import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/email";

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Please provide all required fields." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const crypto = require("crypto");
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpiry = Date.now() + 3600000; // 1 hour

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      image: "https://ui-avatars.com/api/?name=" + encodeURIComponent(name) + "&background=random",
      emailVerified: false,
      verificationToken,
      verificationTokenExpiry,
    });

    try {
      await sendEmail({
        to: email,
        subject: "Verify your SkillSwap account",
        html: `<p>Click below to verify your email:</p><p><a href="${process.env.BASE_URL}/verify-email/${verificationToken}">${process.env.BASE_URL}/verify-email/${verificationToken}</a></p>`,
      });
    } catch (emailError) {
      // If email fails, we could optionally delete the user, but for now we just return an error
      return NextResponse.json(
        { message: "Account created but failed to send verification email. Please contact support." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "User registered successfully. Please check your email to verify your account." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "An error occurred during registration." },
      { status: 500 }
    );
  }
}
