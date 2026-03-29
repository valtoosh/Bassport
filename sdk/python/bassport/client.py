from __future__ import annotations

import json
from typing import Any, Optional
from urllib.request import Request, urlopen
from urllib.error import HTTPError


class BassportError(Exception):
    def __init__(self, message: str, status: int):
        super().__init__(message)
        self.status = status


class Bassport:
    def __init__(self, api_key: str, base_url: str = "https://bassport.io"):
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")

    def _request(self, method: str, path: str, body: dict | None = None) -> Any:
        url = f"{self.base_url}/api/v1{path}"
        headers = {
            "X-API-Key": self.api_key,
            "Content-Type": "application/json",
        }

        data = json.dumps(body).encode() if body else None
        req = Request(url, data=data, headers=headers, method=method)

        try:
            with urlopen(req) as res:
                return json.loads(res.read().decode())
        except HTTPError as e:
            error_body = json.loads(e.read().decode())
            raise BassportError(error_body.get("error", str(e)), e.code) from e

    def issue(
        self,
        agent_name: str,
        framework_origin: str,
        model_base: str,
        deployer_name: str,
        deployer_email: str,
        capabilities: list[str],
        description: str,
        date_of_creation: str | None = None,
        tier: str = "BASIC",
        secondary_origin: str | None = None,
        deployer_github: str | None = None,
        organization_name: str | None = None,
        avatar_url: str | None = None,
        website_url: str | None = None,
        wallet_address: str | None = None,
    ) -> dict:
        body: dict[str, Any] = {
            "agentName": agent_name,
            "dateOfCreation": date_of_creation or "",
            "frameworkOriginCode": framework_origin,
            "modelBase": model_base,
            "deployerName": deployer_name,
            "deployerEmail": deployer_email,
            "capabilities": capabilities,
            "description": description,
            "tier": tier,
        }
        if secondary_origin:
            body["secondaryOriginCode"] = secondary_origin
        if deployer_github:
            body["deployerGithub"] = deployer_github
        if organization_name:
            body["organizationName"] = organization_name
        if avatar_url:
            body["avatarUrl"] = avatar_url
        if website_url:
            body["websiteUrl"] = website_url
        if wallet_address:
            body["walletAddress"] = wallet_address

        result = self._request("POST", "/passports", body)
        return result["passport"]

    def get(self, passport_number: str) -> dict:
        result = self._request("GET", f"/passports/{passport_number}")
        return result["passport"]

    def list(self) -> list[dict]:
        result = self._request("GET", "/passports")
        return result["passports"]

    def verify(self, passport_number: str) -> dict:
        return self._request("GET", f"/verify/{passport_number}")

    def renew(self, passport_number: str) -> dict:
        result = self._request("POST", f"/passports/{passport_number}/renew")
        return result["passport"]

    def revoke(self, passport_number: str) -> dict:
        result = self._request("POST", f"/passports/{passport_number}/revoke")
        return result["passport"]
