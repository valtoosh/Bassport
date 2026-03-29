import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { irysUploader } from "@metaplex-foundation/umi-uploader-irys";
import {
  mplTokenMetadata,
  createNft,
  updateV1,
  burnV1,
  transferV1,
  fetchDigitalAsset,
  TokenStandard,
} from "@metaplex-foundation/mpl-token-metadata";
import {
  generateSigner,
  keypairIdentity,
  percentAmount,
  publicKey,
  type Umi,
  type KeypairSigner,
} from "@metaplex-foundation/umi";
import { base58 } from "@metaplex-foundation/umi/serializers";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PassportNFTData {
  passportNumber: string;
  agentName: string;
  frameworkOriginCode: string;
  frameworkOriginName: string;
  modelBase: string;
  deployerName: string;
  description: string;
  capabilities: string[];
  tier: string;
  expiryDate: string;
  recipientWalletAddress?: string;
}

export interface MintResult {
  mintAddress: string;
  metadataUri: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SOLANA_NOT_CONFIGURED_ERROR =
  "Solana is not configured. Set SOLANA_RPC_URL and SOLANA_WALLET_PRIVATE_KEY environment variables.";

function assertSolanaConfigured(): {
  rpcUrl: string;
  privateKey: string;
} {
  const rpcUrl = process.env.SOLANA_RPC_URL;
  const privateKey = process.env.SOLANA_WALLET_PRIVATE_KEY;

  if (!rpcUrl || !privateKey) {
    throw new Error(SOLANA_NOT_CONFIGURED_ERROR);
  }

  return { rpcUrl, privateKey };
}

/**
 * Build a configured UMI instance with the issuer wallet loaded as identity
 * and payer.
 */
function buildUmi(): { umi: Umi; issuer: KeypairSigner } {
  const { rpcUrl, privateKey } = assertSolanaConfigured();

  const umi = createUmi(rpcUrl)
    .use(mplTokenMetadata())
    .use(irysUploader());

  // Decode the base58-encoded secret key into bytes
  const secretKey = base58.serialize(privateKey);
  const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
  const issuer = umi.use(keypairIdentity(keypair)).identity as KeypairSigner;

  return { umi, issuer };
}

/**
 * Build the Metaplex JSON metadata object for a Bassport NFT.
 */
function buildMetadataJson(data: PassportNFTData) {
  return {
    name: `Bassport: ${data.agentName}`,
    symbol: "BPRT",
    description: data.description,
    image: "https://bassport.io/assets/passport-nft-placeholder.png",
    external_url: `https://bassport.io/verify/${data.passportNumber}`,
    attributes: [
      { trait_type: "Passport Number", value: data.passportNumber },
      { trait_type: "Agent Name", value: data.agentName },
      { trait_type: "Framework Origin", value: data.frameworkOriginName },
      { trait_type: "Framework Code", value: data.frameworkOriginCode },
      { trait_type: "Model Base", value: data.modelBase },
      { trait_type: "Deployer", value: data.deployerName },
      { trait_type: "Tier", value: data.tier },
      { trait_type: "Expiry Date", value: data.expiryDate },
      ...data.capabilities.map((cap) => ({
        trait_type: "Capability",
        value: cap,
      })),
    ],
    properties: {
      category: "identity",
      creators: [
        {
          address: "bassport-issuer",
          share: 100,
        },
      ],
    },
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Mint a new Bassport NFT on Solana using the Metaplex Token Metadata standard.
 *
 * The NFT metadata is uploaded to Arweave via Irys, then a NonFungible token
 * is created. If a recipient wallet address is provided the NFT is transferred
 * to that wallet after minting.
 */
export async function mintPassportNFT(
  data: PassportNFTData
): Promise<MintResult> {
  const { umi } = buildUmi();

  // 1. Upload metadata JSON to Arweave via Irys
  const metadataJson = buildMetadataJson(data);
  const metadataUri = await umi.uploader.uploadJson(metadataJson);

  // 2. Generate a new mint keypair and create the NFT
  const mint = generateSigner(umi);

  await createNft(umi, {
    mint,
    name: `Bassport: ${data.agentName}`,
    symbol: "BPRT",
    uri: metadataUri,
    sellerFeeBasisPoints: percentAmount(0),
    creators: [
      {
        address: umi.identity.publicKey,
        verified: true,
        share: 100,
      },
    ],
    isMutable: true,
  }).sendAndConfirm(umi);

  const mintAddress = mint.publicKey.toString();

  // 3. If a recipient wallet is specified, transfer the NFT
  if (data.recipientWalletAddress) {
    await transferV1(umi, {
      mint: mint.publicKey,
      destinationOwner: publicKey(data.recipientWalletAddress),
      tokenStandard: TokenStandard.NonFungible,
    }).sendAndConfirm(umi);
  }

  return { mintAddress, metadataUri };
}

/**
 * Update the metadata on an existing Bassport NFT (e.g. on renewal to refresh
 * the expiry date).
 *
 * Only the update authority (the issuer wallet) can perform this operation.
 */
export async function updatePassportNFTMetadata(
  mintAddress: string,
  updates: {
    expiryDate?: string;
    description?: string;
    capabilities?: string[];
    tier?: string;
  }
): Promise<{ metadataUri: string }> {
  const { umi } = buildUmi();

  // Fetch the current on-chain digital asset to get existing metadata
  const mintPk = publicKey(mintAddress);
  const asset = await fetchDigitalAsset(umi, mintPk);

  // Fetch existing off-chain JSON metadata
  const existingJson = await umi.downloader
    .download([asset.metadata.uri])
    .then((files) => JSON.parse(new TextDecoder().decode(files[0].buffer)));

  // Merge attribute updates
  const updatedAttributes = [...(existingJson.attributes ?? [])];

  function upsertAttribute(traitType: string, value: string) {
    const idx = updatedAttributes.findIndex(
      (a: { trait_type?: string }) => a.trait_type === traitType
    );
    if (idx >= 0) {
      updatedAttributes[idx] = { trait_type: traitType, value };
    } else {
      updatedAttributes.push({ trait_type: traitType, value });
    }
  }

  if (updates.expiryDate) {
    upsertAttribute("Expiry Date", updates.expiryDate);
  }
  if (updates.tier) {
    upsertAttribute("Tier", updates.tier);
  }
  if (updates.description) {
    existingJson.description = updates.description;
  }
  if (updates.capabilities) {
    // Remove old capability attributes and add new ones
    const nonCapabilities = updatedAttributes.filter(
      (a: { trait_type?: string }) => a.trait_type !== "Capability"
    );
    const newCapabilities = updates.capabilities.map((cap) => ({
      trait_type: "Capability",
      value: cap,
    }));
    updatedAttributes.length = 0;
    updatedAttributes.push(...nonCapabilities, ...newCapabilities);
  }

  existingJson.attributes = updatedAttributes;

  // Upload the updated metadata JSON
  const newMetadataUri = await umi.uploader.uploadJson(existingJson);

  // Update the on-chain metadata to point to the new URI
  await updateV1(umi, {
    mint: mintPk,
    data: {
      ...asset.metadata,
      uri: newMetadataUri,
    },
  }).sendAndConfirm(umi);

  return { metadataUri: newMetadataUri };
}

/**
 * Burn a Bassport NFT (e.g. when a passport is revoked).
 *
 * The issuer must be the current owner of the NFT, or the NFT must have been
 * transferred back to the issuer before burning.
 */
export async function burnPassportNFT(mintAddress: string): Promise<void> {
  const { umi } = buildUmi();

  const mintPk = publicKey(mintAddress);

  await burnV1(umi, {
    mint: mintPk,
    tokenStandard: TokenStandard.NonFungible,
  }).sendAndConfirm(umi);
}
