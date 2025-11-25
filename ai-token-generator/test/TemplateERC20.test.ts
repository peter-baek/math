import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("TemplateERC20", function () {
  async function deployTokenFixture() {
    const [owner, addr1, addr2] = await ethers.getSigners();

    const TemplateERC20 = await ethers.getContractFactory("TemplateERC20");
    const token = await TemplateERC20.deploy(
      "Test Token",
      "TEST",
      18,
      1000000, // Initial supply
      10000000, // Max supply
      true // Minting enabled
    );

    await token.waitForDeployment();

    return { token, owner, addr1, addr2 };
  }

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      const { token } = await loadFixture(deployTokenFixture);

      expect(await token.name()).to.equal("Test Token");
      expect(await token.symbol()).to.equal("TEST");
    });

    it("Should set the right decimals", async function () {
      const { token } = await loadFixture(deployTokenFixture);

      expect(await token.decimals()).to.equal(18);
    });

    it("Should assign initial supply to owner", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);

      const ownerBalance = await token.balanceOf(owner.address);
      expect(ownerBalance).to.equal(ethers.parseUnits("1000000", 18));
    });

    it("Should set max supply correctly", async function () {
      const { token } = await loadFixture(deployTokenFixture);

      expect(await token.maxSupply()).to.equal(ethers.parseUnits("10000000", 18));
    });
  });

  describe("Minting", function () {
    it("Should allow minter to mint tokens", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);

      await token.mint(addr1.address, ethers.parseUnits("100", 18));

      expect(await token.balanceOf(addr1.address)).to.equal(
        ethers.parseUnits("100", 18)
      );
    });

    it("Should not exceed max supply when minting", async function () {
      const { token, addr1 } = await loadFixture(deployTokenFixture);

      await expect(
        token.mint(addr1.address, ethers.parseUnits("20000000", 18))
      ).to.be.revertedWith("Max supply exceeded");
    });

    it("Should not allow non-minter to mint", async function () {
      const { token, addr1 } = await loadFixture(deployTokenFixture);

      await expect(
        token.connect(addr1).mint(addr1.address, ethers.parseUnits("100", 18))
      ).to.be.reverted;
    });
  });

  describe("Burning", function () {
    it("Should allow token holders to burn their tokens", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);

      const initialBalance = await token.balanceOf(owner.address);
      await token.burn(ethers.parseUnits("1000", 18));

      expect(await token.balanceOf(owner.address)).to.equal(
        initialBalance - ethers.parseUnits("1000", 18)
      );
    });
  });

  describe("Pausing", function () {
    it("Should allow pauser to pause transfers", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);

      await token.pause();

      await expect(
        token.transfer(addr1.address, ethers.parseUnits("100", 18))
      ).to.be.reverted;
    });

    it("Should allow pauser to unpause", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);

      await token.pause();
      await token.unpause();

      await token.transfer(addr1.address, ethers.parseUnits("100", 18));

      expect(await token.balanceOf(addr1.address)).to.equal(
        ethers.parseUnits("100", 18)
      );
    });
  });

  describe("Access Control", function () {
    it("Should grant admin role to deployer", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);

      const DEFAULT_ADMIN_ROLE = await token.DEFAULT_ADMIN_ROLE();
      expect(await token.hasRole(DEFAULT_ADMIN_ROLE, owner.address)).to.be.true;
    });

    it("Should grant minter role to deployer", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);

      const MINTER_ROLE = await token.MINTER_ROLE();
      expect(await token.hasRole(MINTER_ROLE, owner.address)).to.be.true;
    });
  });
});
