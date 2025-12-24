import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import { redirect } from "next/navigation"
import { prisma } from "./prisma"

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return null
  }
  
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })
  
  return user
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    // For demo: create a default user automatically
    const defaultUser = await prisma.user.upsert({
      where: { email: "demo@honeysaas.com" },
      update: {},
      create: {
        email: "demo@honeysaas.com",
        timezone: "America/New_York",
        currency: "USD",
      },
    })
    return defaultUser
  }
  return user
}

