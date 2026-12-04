# Backend API & AdMob 10% Revenue Share Specification
**Application:** Nee Tower Fight (`ca-app-pub-6199828614841979~8134799322`)

## 1. Environment Configuration (`.env`)
```bash
# AdMob App ID & Secret
ADMOB_APP_ID=ca-app-pub-6199828614841979~8134799322
ADMOB_PUBLISHER_ID=pub-6199828614841979

# Ad Units
ADMOB_APP_OPEN_UNIT=ca-app-pub-6199828614841979/2812375797
ADMOB_BANNER_UNIT=ca-app-pub-6199828614841979/7574902831
ADMOB_INTERSTITIAL_UNIT=ca-app-pub-6199828614841979/3892301981
ADMOB_REWARDED_UNIT=ca-app-pub-6199828614841979/5696338243
ADMOB_REWARDED_INTERSTITIAL_UNIT=ca-app-pub-6199828614841979/7751655947
ADMOB_NATIVE_UNIT=ca-app-pub-6199828614841979/3070174908

# Revenue Share Configuration
REVENUE_SHARE_RATE=0.10          # 10% player share
MINIMUM_PAYOUT_USD=5.00          # Minimum withdrawal
ANTI_CHEAT_HMAC_SECRET=your_super_secret_signing_key_here

# Database & Server
DATABASE_URL=postgres://user:password@localhost:5432/neetowerfight
PORT=4000
```

---

## 2. API Endpoints

### `POST /api/v1/ad-events/log`
Records an ad impression and calculates the player's 10% net share.

**Request Body:**
```json
{
  "playerId": "usr_player_7267",
  "sessionId": "sess_1711200000_abc123",
  "format": "rewarded",
  "adUnitId": "ca-app-pub-6199828614841979/5696338243",
  "verificationToken": "tok_9f3b12",
  "timestamp": 1711200000000
}
```

**Anti-Cheat Validation:**
1. Validates that the rate of rewarded ads for `playerId` does not exceed 30 per 24-hour rolling window.
2. Checks that the interval between full-screen ads is at least 15 seconds.
3. Cryptographically hashes `adEventId:playerId:timestamp` with `ANTI_CHEAT_HMAC_SECRET`.

**Response:**
```json
{
  "success": true,
  "adEventId": "adevt_1711200000_abc123",
  "grossRevenueUsd": 0.0285,
  "playerShareUsd": 0.00285,
  "status": "pending",
  "pendingBalanceUsd": 0.1425,
  "availableBalanceUsd": 1.2500
}
```

---

### `GET /api/v1/wallet/:playerId`
Retrieves the authoritative financial ledger and revenue share balance for a player.

**Response:**
```json
{
  "playerId": "usr_player_7267",
  "totalAdsWatched": 48,
  "totalGrossRevenueUsd": 1.3680,
  "totalEarnedShareUsd": 0.1368,
  "availableBalanceUsd": 0.1100,
  "pendingBalanceUsd": 0.0268,
  "minimumPayoutUsd": 5.00,
  "payoutEligible": false,
  "adCountByFormat": {
    "rewarded": 32,
    "rewarded_interstitial": 6,
    "interstitial": 4,
    "app_open": 2,
    "native": 3,
    "banner": 1
  }
}
```

---

### `POST /api/v1/wallet/payout-request`
Submits a payout withdrawal request. Requires verified available balance $\ge \$5.00$.

**Request Body:**
```json
{
  "playerId": "usr_player_7267",
  "amountUsd": 5.00,
  "payoutMethod": "paypal",
  "destinationAccount": "commander@gmail.com"
}
```

---

### `GET /api/v1/admob/ssv-callback`
Handles Google AdMob Server-Side Verification (SSV) query callbacks to authenticate rewarded video completions via Google's public key ECDSA signatures.
