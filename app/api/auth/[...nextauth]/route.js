import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [

    // GOOGLE LOGIN
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),

    // EMAIL + PASSWORD LOGIN
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email"
        },

        password: {
          label: "Password",
          type: "password"
        }
      },

      async authorize(credentials) {

        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing email or password");
        }

        await connectToDatabase();

        const user = await User.findOne({
          email: credentials.email
        });

        if (!user) {
          throw new Error("No user found with this email");
        }

        // Migration-safe for old users
        if (!user.password) {
          throw new Error(
            "Please create a password for this account."
          );
        }

        if (user.emailVerified === false) {
          throw new Error("Please verify your email first.");
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValid) {
          throw new Error("Invalid password");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image || null,
        };
      }
    })
  ],

  callbacks: {

    async signIn({ user, account }) {

      // GOOGLE LOGIN
      if (account.provider === "google") {

        await connectToDatabase();

        let existingUser = await User.findOne({
          email: user.email
        });

        if (!existingUser) {

          existingUser = await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            emailVerified: true,
          });
        }

        user.id = existingUser._id.toString();
      }

      return true;
    },

    async jwt({ token, user }) {

      if (user) {
        token.id = user.id;
      }

      return token;
    },

    async session({ session, token }) {

      if (token) {
        session.user.id = token.id;
      }

      return session;
    }
  },

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  secret:
    process.env.NEXTAUTH_SECRET ||
    "default_secret_for_learning_development_12345",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };