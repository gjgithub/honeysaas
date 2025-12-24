import { NextAuthOptions } from "next-auth"
import EmailProvider from "next-auth/providers/email"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "./prisma"
import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    EmailProvider({
      server: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM || "noreply@honeysaas.com",
      async sendVerificationRequest({ identifier: email, url, provider }) {
        if (resend) {
          try {
            await resend.emails.send({
              from: provider.from as string,
              to: email,
              subject: "Sign in to HoneySaaS",
              html: `
                <h1>Sign in to HoneySaaS</h1>
                <p>Click the link below to sign in:</p>
                <a href="${url}">${url}</a>
              `,
            })
          } catch (error) {
            console.error("Failed to send email via Resend:", error)
            // Fallback to console in development
            console.log("Magic link:", url)
          }
        } else {
          // Fallback to console in development
          console.log("Magic link:", url)
        }
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    verifyRequest: "/auth/verify",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
}

