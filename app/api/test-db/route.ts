import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        await prisma.$queryRaw`SELECT NOW()`;

        const userCount = await prisma.user.count();

        return Response.json({
            success: true,
            database: "Connected",
            users: userCount,
            timestamp: new Date(),
        });
    } catch (error) {
        return Response.json({
            success: false,
            error: String(error),
        });
    }
}