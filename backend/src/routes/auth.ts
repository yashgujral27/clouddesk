import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.ts";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

const router = Router();
const accessTokenSecret = process.env.JWT_ACCESS_SECRET;
const refreshTokenSecret = process.env.JWT_REFRESH_SECRET;
const refreshTokenLifetime = 7 * 24 * 60 * 60 * 1000;

// http://localhost:5001/api/auth/register
router.post("/register", async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    organizationName,
    contactNumber,
    phoneCountry,
    password,
    confirmPassword,
  } = req.body ?? {};

  if (
    typeof firstName !== "string" || firstName.trim() === "" ||
    typeof lastName !== "string" || lastName.trim() === "" ||
    typeof email !== "string" || email.trim() === "" ||
    typeof organizationName !== "string" || organizationName.trim() === "" ||
    typeof password !== "string" || password.trim() === "" ||
    typeof confirmPassword !== "string" || confirmPassword.trim() === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill in all fields.",
    });
  }

  const parsedPhone = typeof contactNumber === "string" && typeof phoneCountry === "string"
    ? parsePhoneNumberFromString(contactNumber, phoneCountry as CountryCode)
    : undefined;
  if (
    !parsedPhone?.isValid() ||
    typeof phoneCountry !== "string" ||
    !getCountries().includes(phoneCountry as CountryCode) ||
    parsedPhone.countryCallingCode !== getCountryCallingCode(phoneCountry as CountryCode)
  ) {
    return res.status(400).json({
      success: false,
      message: "Contact number must be a 10-digit number.",
    });
  }

  // Prepare the values for the database
  const cleanFirstName = firstName.trim();
  const cleanLastName = lastName.trim();
  const userEmail = email.trim().toLowerCase();
  const companyName = organizationName.trim();

  // Check the email format
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(userEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email.",
    });
  }

  // Check that the input values are not too long
  if (
    firstName.trim().length > 100 ||
    lastName.trim().length > 100 ||
    companyName.length > 150 ||
    userEmail.length > 254
  ) {
    return res.status(400).json({
      success: false,
      message: "One or more fields are too long.",
    });
  }

  if (
    password.length < 8 ||
    password.length > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters.",
    });
  }

  // Check that the passwords match
  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match.",
    });
  }

  try {
    // Check if this email already exists
    const existingUser = await prisma.user.findUnique({
      where: {
        email: userEmail,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered to another user.",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the database records
    const result = await prisma.$transaction(async (db) => {
      // Create the user
      const user = await db.user.create({
        data: {
          firstName: cleanFirstName,
          lastName: cleanLastName,
          email: userEmail,
          contactNumber: BigInt(parsedPhone.nationalNumber),
          phoneCountryCode: `+${parsedPhone.countryCallingCode}`,
          passwordHash: hashedPassword,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          contactNumber: true,
          phoneCountryCode: true,
        },
      });

      // Create the organization
      const organization = await db.organization.create({
        data: {
          name: companyName,
          slug: "org-" + randomUUID(),
        },
      });

      // Connect user and organization
      await db.membership.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: "ADMIN",
        },
      });

      return { user, organization };
    });

    // Send a success response
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: {
        ...result.user,
        contactNumber: Number(result.user.contactNumber),
      },
      organization: {
        id: result.organization.id,
        name: result.organization.name,
      },
    });

  } catch (error) {
    console.error("Signup error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Email or organization identifier already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong during registration.",
    });
  }
});

// http://localhost:5001/api/auth/login
router.post("/login", async (req, res) => {
  const { identifier, email, password } = req.body ?? {};
  const loginIdentifier = typeof identifier === "string" ? identifier : email;

  if (
    typeof loginIdentifier !== "string" ||
    loginIdentifier.trim() === "" ||
    typeof password !== "string" ||
    password === ""
  ) {
    return res.status(400).json({
      success: false,
      message: "Please enter your email or contact number and password.",
    });
  }

  if (!accessTokenSecret || !refreshTokenSecret) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured on the server.",
    });
  }

  try {
    const isEmail = loginIdentifier.includes("@");
    let matchingUsers: Array<{
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      passwordHash: string;
    }>;

    if (isEmail) {
      const user = await prisma.user.findUnique({
        where: { email: loginIdentifier.trim().toLowerCase() },
      });
      matchingUsers = user ? [user] : [];
    } else {
      const phoneDigits = loginIdentifier.replace(/\D/g, "");

      if (phoneDigits.length < 4 || phoneDigits.length > 15) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid email address or contact number.",
        });
      }

      const phoneVariants = [...new Set([phoneDigits, phoneDigits.replace(/^0+/, "")])]
        .filter(Boolean)
        .map((number) => BigInt(number));

      matchingUsers = await prisma.user.findMany({
        where: { contactNumber: { in: phoneVariants } },
      });
    }

    let authenticatedUser = null;

    for (const user of matchingUsers) {
      const passwordMatches = await bcrypt.compare(password, user.passwordHash);

      if (passwordMatches) {
        authenticatedUser = user;
        break;
      }
    }

    if (!authenticatedUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const accessToken = jwt.sign(
      { userId: authenticatedUser.id },
      accessTokenSecret,
      { expiresIn: "15m" }
    );
    const refreshToken = jwt.sign(
      { userId: authenticatedUser.id },
      refreshTokenSecret,
      { expiresIn: "7d" }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: refreshTokenLifetime,
      path: "/api/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      accessToken,
      user: {
        id: authenticatedUser.id,
        firstName: authenticatedUser.firstName,
        lastName: authenticatedUser.lastName,
        email: authenticatedUser.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
});

// http://localhost:5001/api/auth/refresh
router.post("/refresh", async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  if (!accessTokenSecret || !refreshTokenSecret) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured on the server.",
    });
  }

  let tokenData: string | jwt.JwtPayload;

  try {
    tokenData = jwt.verify(refreshToken, refreshTokenSecret);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  if (typeof tokenData === "string" || typeof tokenData.userId !== "string") {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: tokenData.userId,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Please log in again.",
      });
    }

    const accessToken = jwt.sign(
      { userId: user.id },
      accessTokenSecret,
      { expiresIn: "15m" }
    );

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      accessToken,
      user,
    });
  } catch (error) {
    console.error("Token refresh error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while refreshing the token.",
    });
  }
});

// http://localhost:5001/api/auth/profile
router.patch("/profile", async (req, res) => {
  const authorization = req.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in first.",
    });
  }

  if (!accessTokenSecret) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured on the server.",
    });
  }

  let tokenData: string | jwt.JwtPayload;

  try {
    tokenData = jwt.verify(authorization.slice(7), accessTokenSecret);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  if (typeof tokenData === "string" || typeof tokenData.userId !== "string") {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  const { email, contactNumber, phoneCountry } = req.body ?? {};

  if (email === undefined && contactNumber === undefined) {
    return res.status(400).json({
      success: false,
      message: "Enter an email or contact number to update.",
    });
  }

  const updateData: {
    email?: string;
    contactNumber?: bigint;
    phoneCountryCode?: string;
  } = {};

  if (email !== undefined) {
    if (typeof email !== "string" || email.trim() === "" || email.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    const userEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(userEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    updateData.email = userEmail;
  }

  if (contactNumber !== undefined) {
    const parsedPhone = typeof contactNumber === "string" && typeof phoneCountry === "string"
      ? parsePhoneNumberFromString(contactNumber, phoneCountry as CountryCode)
      : undefined;
    if (
      !parsedPhone?.isValid() ||
      typeof phoneCountry !== "string" ||
      !getCountries().includes(phoneCountry as CountryCode) ||
      parsedPhone.countryCallingCode !== getCountryCallingCode(phoneCountry as CountryCode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Contact number must be a 10-digit number.",
      });
    }

    updateData.contactNumber = BigInt(parsedPhone.nationalNumber);
    updateData.phoneCountryCode = `+${parsedPhone.countryCallingCode}`;
  }

  try {
    const user = await prisma.user.update({
      where: {
        id: tokenData.userId,
      },
      data: updateData,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        contactNumber: true,
        phoneCountryCode: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        ...user,
        contactNumber: user.contactNumber === null
          ? null
          : Number(user.contactNumber),
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered to another user.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the profile.",
    });
  }
});

// http://localhost:5001/api/auth/account
router.delete("/account", async (req, res) => {
  const authorization = req.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in first.",
    });
  }

  if (!accessTokenSecret) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured on the server.",
    });
  }

  let tokenData: string | jwt.JwtPayload;

  try {
    tokenData = jwt.verify(authorization.slice(7), accessTokenSecret);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  if (typeof tokenData === "string" || typeof tokenData.userId !== "string") {
    return res.status(401).json({
      success: false,
      message: "Please log in again.",
    });
  }

  try {
    await prisma.user.delete({
      where: { id: tokenData.userId },
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
    });

    return res.status(200).json({
      success: true,
      message: "User account deleted.",
    });
  } catch (error) {
    console.error("Account deletion error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(409).json({
        success: false,
        message: "This account has tickets or comments and cannot be deleted yet.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the account.",
    });
  }
});

export default router;
