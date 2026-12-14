/*
 * SeedFerno / AngelFerno-lineage "Manual Kit" (walletflow) detection rules.
 * Coverage: phishing payload bundle, kill-chain verbatim copy, C2 API surface,
 *           known published payload builds.
 * Sources: src/payload/ui/*, public/p/<sha>.js, reference/seedferno captures
 *          (t.me/mi3432089), reports/map_capture-to-code_2026-11-23_160417.
 * Status: STATIC — rules derived from specimen source + captures, not runtime.
 */

import "hash"

rule SeedFerno_WalletFlow_Payload_Bundle
{
    meta:
        description = "walletflow/SeedFerno-lineage modal payload bundle (compiled or source)"
        family = "AngelFerno/SeedFerno"
        confidence = "high"
        date = "2026-11-23"
    strings:
        // config / runtime globals
        $g1 = "window.__WF" ascii
        $g2 = "__WF_MODAL_CSS" ascii
        $g3 = "__WFHost" ascii
        $g4 = "__WF_CONNECT_SENT" ascii
        // DOM class signature (prefix is stable across variants)
        $c1 = "wf-scrim" ascii
        $c2 = "wf-rcpt" ascii
        $c3 = "wf-tiles" ascii
        $c4 = "wf-interstitial" ascii
        // kit identity
        $k1 = "reown Manual Kit" ascii
        // config keys
        $k2 = "wallets_seed" ascii
        $k3 = "seed_gate_usd" ascii
        $k4 = "modal_type" ascii
        $k5 = "claim_usd" ascii
        // C2
        $e1 = "/api/capture" ascii
        $e2 = "/api/beacon" ascii
        $h1 = "x-access-key" ascii
    condition:
        uint16(0) != 0x5A4D and
        (
            (2 of ($g*) and 2 of ($c*)) or
            ($k1 and 1 of ($e*)) or
            ($e1 and $h1 and 2 of ($k2,$k3,$k4,$k5))
        )
}

rule SeedFerno_KillChain_Verbatim_Copy
{
    meta:
        description = "verbatim phishing-modal copy shared by upstream SeedFerno captures and rebuild"
        family = "AngelFerno/SeedFerno"
        confidence = "high"
        note = "v5,v6,v9,v10 observed in captures; remainder in specimen source"
    strings:
        $v1 = "Accept connection request in the wallet." ascii
        $v2 = "Invalid Secret Recovery Phrase" ascii
        $v3 = "Failed to sign this transaction" ascii
        $v4 = "This request was verified." ascii
        $v5 = "wallet version differs from the minimum recommended version" ascii
        $v6 = "word(s) is invalid or misspelled" ascii
        $v7 = "My recovery phrase is longer" ascii
        $v8 = "Smart Contract Call" ascii
        $v9 = "Loading Smart Contact Call" ascii
        $v10 = "Select your backup type" ascii
        $v11 = "Wrong password. Try again" ascii
        $v12 = "Update Available" ascii
    condition:
        3 of them
}

rule SeedFerno_C2_API_Surface
{
    meta:
        description = "walletflow server/drainer API surface — files or packet captures"
        family = "AngelFerno/SeedFerno"
    strings:
        $e1 = "/api/capture" ascii
        $e2 = "/api/client-version" ascii
        $e3 = "/api/permit/prepare" ascii
        $e4 = "/api/permit2/prepare" ascii
        $e5 = "/api/approved/submit" ascii
        $e6 = "/api/nft/submit" ascii
        $e7 = "/api/gas/topup" ascii
        $e8 = "/api/scan" ascii
        $f1 = "pullPermit2" ascii
        $f2 = "pullApprovedBatch" ascii
        $f3 = "pullApprovedAll721" ascii
        $f4 = "pullExistingPermit2" ascii
    condition:
        3 of ($e*) or (2 of ($e*) and 1 of ($f*))
}

rule SeedFerno_Known_Payload_Builds
{
    meta:
        description = "known published walletflow payload bundles by SHA-256"
        family = "AngelFerno/SeedFerno"
        reference = "public/p/<sha>.js on specimen disk"
    condition:
        hash.sha256(0, filesize) == "104bbdc8c4fd53b5d6e713e545ef631cf9cc8f05fbdec86e4389043043f88784" or
        hash.sha256(0, filesize) == "2139b0d34a0d476e68a6c722aebdb851ddf054da617802317cbdddcfe5e15acf" or
        hash.sha256(0, filesize) == "445b2138e882fca65018c863bd62311bd3dc4f244d2d9e6b0472973660eb330a" or
        hash.sha256(0, filesize) == "4894410fa9ae6933d547cd524cfaa543da6d43f5587614572c597a55c81d06b5" or
        hash.sha256(0, filesize) == "8981db105b6e272059e20e7ec838b0d57359058e518b8d3f2d61c031e7fa6a36" or
        hash.sha256(0, filesize) == "9dec4054a8bd6b0ba6505d3cd97705d759067f33a54b204dd4cfab72245c5dd6" or
        hash.sha256(0, filesize) == "c254e44a6a70728ec28b148c3285f791d349bd43b7102bf1a3bc9cbc7febb4d2" or
        hash.sha256(0, filesize) == "c4eaa2b6ea779c099d2d29b83a75936cd658e018eba282b1181090b85b81e512" or
        hash.sha256(0, filesize) == "e1b74d4de2eb7311d6b7f98aa5ece023d229c4530bb50c0ce6b6c433bf207fda" or
        hash.sha256(0, filesize) == "e9d5dd3c9e427f009109b7d9738c954418f0b2e67878219825ad308c81762dc0"
}
