import { NextResponse } from "next/server";
import { requireAuth, checkRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();

    // Role Guard: Only ADMIN can change teammate roles
    if (!checkRole(user.role, ["ADMIN"])) {
      return NextResponse.json({ error: "Forbidden: Only Admins can modify member roles" }, { status: 403 });
    }

    const { id } = params;
    const { role } = await req.json();

    if (!["ADMIN", "ANALYST", "VIEWER"].includes(role)) {
      return NextResponse.json({ error: "Invalid role specified" }, { status: 400 });
    }

    const existingMember = await db.user.findFirst({
      where: { id, workspaceId: user.workspaceId },
    });

    if (!existingMember) {
      return NextResponse.json({ error: "Member not found in workspace" }, { status: 404 });
    }

    const updatedMember = await db.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, member: updatedMember });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to update role" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();

    // Role Guard: Only ADMIN can remove team members
    if (!checkRole(user.role, ["ADMIN"])) {
      return NextResponse.json({ error: "Forbidden: Only Admins can remove team members" }, { status: 403 });
    }

    const { id } = params;

    // Prevent Admin from deleting themselves
    if (id === user.id) {
      return NextResponse.json({ error: "You cannot remove your own admin account" }, { status: 400 });
    }

    const existingMember = await db.user.findFirst({
      where: { id, workspaceId: user.workspaceId },
    });

    if (!existingMember) {
      return NextResponse.json({ error: "Member not found in workspace" }, { status: 404 });
    }

    await db.user.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Member removed successfully" });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to remove member" }, { status: 500 });
  }
}
