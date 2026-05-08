import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ message: "Email is required." }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findOne({ email });

    if (!user) {
      // Return success to prevent email enumeration
      return NextResponse.json(
        { message: "If an account exists, a password reset link has been sent." },
        { status: 200 }
      );
    }

    const crypto = require("crypto");
    const resetPasswordToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordExpires = Date.now() + 3600000; // 1 hour

    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = resetPasswordExpires;
    await user.save();

    try {
      const { Resend } = require("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "onboarding@resend.dev",
        to: email,
        subject: "SkillSwap Password Reset",
        html: `<p>Click below to reset your password:</p><p><a href="${process.env.BASE_URL}/reset-password/${resetPasswordToken}">${process.env.BASE_URL}/reset-password/${resetPasswordToken}</a></p><p>If you didn't request this, please ignore this email.</p>`,
      });
    } catch (emailError) {
      console.error("Failed to send reset password email:", emailError);
      // Fall through to success message to prevent email enumeration
    }

    return NextResponse.json(
      { message: "If an account exists, a password reset link has been sent." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { message: "An error occurred." },
      { status: 500 }
    );
  }
}
