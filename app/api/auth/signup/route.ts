import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, password, workspaceName } = await req.json();

    if (!name || !email || !password || !workspaceName) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
    }

    // 1. Create Workspace
    const workspace = await db.workspace.create({
      data: {
        name: workspaceName,
      },
    });

    // 2. Hash Password
    const passwordHash = await bcrypt.hash(password, 10);

    // 3. Create User as ADMIN (Acceptance Criterion C1)
    const user = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        workspaceId: workspace.id,
      },
    });

    // 4. Seed basic default theme for the workspace
    await db.theme.createMany({
      data: [
        { name: "Onboarding Friction", description: "Signup and setup issues", color: "#ef4444", workspaceId: workspace.id },
        { name: "Billing Complaints", description: "Pricing and invoice issues", color: "#dc2626", workspaceId: workspace.id },
        { name: "Performance Issues", description: "Speed and timeout issues", color: "#b91c1c", workspaceId: workspace.id },
      ],
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: workspace.id,
        workspaceName: workspace.name,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Signup failed" }, { status: 500 });
  }
}
