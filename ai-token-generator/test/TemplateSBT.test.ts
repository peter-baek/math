import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("TemplateSBT", function () {
  async function deploySBTFixture() {
    const [owner, addr1, addr2] = await ethers.getSigners();

    const TemplateSBT = await ethers.getContractFactory("TemplateSBT");
    const sbt = await TemplateSBT.deploy(
      "Achievement Badge",
      "ACH",
      "ipfs://QmExample/",
      1000, // Max supply
      true, // Revokable
      true  // One per address
    );

    await sbt.waitForDeployment();

    return { sbt, owner, addr1, addr2 };
  }

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      const { sbt } = await loadFixture(deploySBTFixture);

      expect(await sbt.name()).to.equal("Achievement Badge");
      expect(await sbt.symbol()).to.equal("ACH");
    });

    it("Should set revokable flag", async function () {
      const { sbt } = await loadFixture(deploySBTFixture);

      expect(await sbt.revokable()).to.be.true;
    });

    it("Should set onePerAddress flag", async function () {
      const { sbt } = await loadFixture(deploySBTFixture);

      expect(await sbt.onePerAddress()).to.be.true;
    });
  });

  describe("Minting", function () {
    it("Should allow minter to mint SBT", async function () {
      const { sbt, owner, addr1 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);

      expect(await sbt.balanceOf(addr1.address)).to.equal(1);
      expect(await sbt.ownerOf(0)).to.equal(addr1.address);
    });

    it("Should not allow minting more than one per address when onePerAddress is true", async function () {
      const { sbt, addr1 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);

      await expect(sbt.safeMint(addr1.address)).to.be.revertedWith(
        "Address already has a token"
      );
    });

    it("Should not exceed max supply", async function () {
      const [owner] = await ethers.getSigners();

      const TemplateSBT = await ethers.getContractFactory("TemplateSBT");
      const sbt = await TemplateSBT.deploy(
        "Limited Badge",
        "LIM",
        "",
        2, // Max supply = 2
        true,
        false // One per address = false
      );

      const [, addr1, addr2, addr3] = await ethers.getSigners();

      await sbt.safeMint(addr1.address);
      await sbt.safeMint(addr2.address);

      await expect(sbt.safeMint(addr3.address)).to.be.revertedWith(
        "Max supply reached"
      );
    });
  });

  describe("Soulbound Behavior", function () {
    it("Should not allow transfers", async function () {
      const { sbt, owner, addr1, addr2 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);

      await expect(
        sbt.connect(addr1).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.revertedWith("SBT: Tokens are soulbound and cannot be transferred");
    });

    it("Should not allow approvals", async function () {
      const { sbt, addr1, addr2 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);

      await expect(
        sbt.connect(addr1).approve(addr2.address, 0)
      ).to.be.revertedWith("SBT: Approvals are not allowed for soulbound tokens");
    });

    it("Should not allow setApprovalForAll", async function () {
      const { sbt, addr1, addr2 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);

      await expect(
        sbt.connect(addr1).setApprovalForAll(addr2.address, true)
      ).to.be.revertedWith("SBT: Approvals are not allowed for soulbound tokens");
    });
  });

  describe("Revocation", function () {
    it("Should allow admin to revoke when revokable is true", async function () {
      const { sbt, owner, addr1 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);
      expect(await sbt.balanceOf(addr1.address)).to.equal(1);

      await sbt.revoke(0);

      expect(await sbt.balanceOf(addr1.address)).to.equal(0);
    });

    it("Should update hasToken mapping after revocation", async function () {
      const { sbt, addr1 } = await loadFixture(deploySBTFixture);

      await sbt.safeMint(addr1.address);
      expect(await sbt.hasToken(addr1.address)).to.be.true;

      await sbt.revoke(0);

      expect(await sbt.hasToken(addr1.address)).to.be.false;
    });

    it("Should not allow revocation when revokable is false", async function () {
      const [owner, addr1] = await ethers.getSigners();

      const TemplateSBT = await ethers.getContractFactory("TemplateSBT");
      const sbt = await TemplateSBT.deploy(
        "Permanent Badge",
        "PERM",
        "",
        0,
        false, // Revokable = false
        true
      );

      await sbt.safeMint(addr1.address);

      await expect(sbt.revoke(0)).to.be.revertedWith(
        "Tokens are not revokable"
      );
    });
  });

  describe("hasToken", function () {
    it("Should correctly track token ownership", async function () {
      const { sbt, addr1, addr2 } = await loadFixture(deploySBTFixture);

      expect(await sbt.hasToken(addr1.address)).to.be.false;

      await sbt.safeMint(addr1.address);

      expect(await sbt.hasToken(addr1.address)).to.be.true;
      expect(await sbt.hasToken(addr2.address)).to.be.false;
    });
  });
});
