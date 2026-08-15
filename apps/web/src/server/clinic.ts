"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { requirePermission, requireUser } from "@/lib/session";
import { track } from "@/lib/analytics";

const submitSchema = z.object({
  name: z.string().min(3),
  contact: z.string().min(5),
  domicile: z.string().min(3),
  category: z.string().min(3),
  chronology: z.string().min(20),
  urgency: z.enum(["low", "medium", "high"]),
  consent: z.literal(true),
});

export async function submitClinicCase(input: z.infer<typeof submitSchema>) {
  const ctx = await requirePermission("clinic.submit");
  const data = submitSchema.parse(input);
  const client = await prisma.clinicClient.create({
    data: {
      userId: ctx.userId,
      name: data.name,
      contact: data.contact,
      domicile: data.domicile,
      consent: true,
    },
  });
  const clinicCase = await prisma.clinicCase.create({
    data: {
      institutionId: ctx.institutionId,
      clientId: client.id,
      category: data.category,
      chronology: data.chronology,
      urgency: data.urgency,
      status: "submitted",
    },
  });
  await prisma.auditLog.create({
    data: {
      userId: ctx.userId,
      institutionId: ctx.institutionId,
      action: "clinic_submitted",
      entity: "clinic_case",
      entityId: clinicCase.id,
    },
  });
  await track("clinic_submitted", ctx.userId, { caseId: clinicCase.id });
  return clinicCase;
}

export async function updateClinicStatus(caseId: string, status: string) {
  const ctx = await requirePermission("clinic.manage");
  const updated = await prisma.clinicCase.update({
    where: { id: caseId },
    data: { status },
  });
  await prisma.auditLog.create({
    data: {
      userId: ctx.userId,
      institutionId: ctx.institutionId,
      action: "clinic_status",
      entity: "clinic_case",
      entityId: caseId,
      metadata: JSON.stringify({ status }),
    },
  });
  return updated;
}

export async function assignClinicCase(caseId: string, assigneeId: string, role: string) {
  const ctx = await requirePermission("clinic.manage");
  const assignment = await prisma.clinicAssignment.create({
    data: { caseId, assigneeId, assignedById: ctx.userId, role },
  });
  await prisma.clinicCase.update({ where: { id: caseId }, data: { status: "assigned" } });
  await prisma.auditLog.create({
    data: {
      userId: ctx.userId,
      institutionId: ctx.institutionId,
      action: "clinic_assignment",
      entity: "clinic_case",
      entityId: caseId,
      metadata: JSON.stringify({ assigneeId, role }),
    },
  });
  return assignment;
}

export async function getMyClinicCases() {
  const ctx = await requireUser();
  return prisma.clinicCase.findMany({
    where: {
      OR: [
        { client: { userId: ctx.userId } },
        { assignments: { some: { assigneeId: ctx.userId } } },
        ...(ctx.roles.some((r) => ["superadmin", "institution_admin", "clinic_staff", "supervisor"].includes(r))
          ? [{ institutionId: ctx.institutionId }]
          : []),
      ],
    },
    include: { client: true, appointments: true, assignments: true },
    orderBy: { createdAt: "desc" },
  });
}
