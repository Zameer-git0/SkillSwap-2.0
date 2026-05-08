import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html }) {
  console.log("Sending verification email...");
  try {
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject,
      html,
    });
    console.log("Resend response:", response);
    
    // Check if resend returned an error inside its successful resolution
    if (response.error) {
      throw response.error;
    }
    
    return response;
  } catch (error) {
    console.error("Email failed:", error);
    throw error;
  }
}
