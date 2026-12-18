import { describe, expect, it } from "vitest";
import { ckbHash, toHex } from "@/lib/fiber/ckbHash";

describe("ckbHash (blake2b-256, person ckb-default-hash)", () => {
  it("matches Python hashlib.blake2b(digest_size=32, person=b'ckb-default-hash')", () => {
    // python3 -c "import hashlib; print(hashlib.blake2b(b'landed-fiber-test-preimage', digest_size=32, person=b'ckb-default-hash').hexdigest())"
    expect(toHex(ckbHash(new TextEncoder().encode("landed-fiber-test-preimage")))).toBe(
      "c2d198515405986effebdad3a7017081bb6d32f677b20a75861ec491f899d2fe",
    );
  });

  it("hashes empty input deterministically", () => {
    // python3 -c "import hashlib; print(hashlib.blake2b(b'', digest_size=32, person=b'ckb-default-hash').hexdigest())"
    expect(toHex(ckbHash(new Uint8Array(0)))).toBe("44f4c69744d5f8c55d642062949dcae49bc4e7ef43d388c5a12f42b5633d163e");
  });
});
