"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";

export async function completeLesson(lessonId: string) {
  const ctx = await requirePermission("learn.read");
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { module: { include: { course: { include: { modules: { include: { lessons: true } } } } } } },
  });
  if (!lesson) throw new Error("Pelajaran tidak ditemukan");

  await prisma.lessonProgress.upsert({
    where: { lessonId_userId: { lessonId, userId: ctx.userId } },
    update: { completed: true, completedAt: new Date() },
    create: { lessonId, userId: ctx.userId, completed: true, completedAt: new Date() },
  });

  const allLessons = lesson.module.course.modules.flatMap((m) => m.lessons);
  const done = await prisma.lessonProgress.count({
    where: { userId: ctx.userId, completed: true, lessonId: { in: allLessons.map((l) => l.id) } },
  });
  await prisma.courseProgress.upsert({
    where: { courseId_userId: { courseId: lesson.module.courseId, userId: ctx.userId } },
    update: {
      completedLessons: done,
      totalLessons: allLessons.length,
      percent: Math.round((done / Math.max(allLessons.length, 1)) * 100),
    },
    create: {
      courseId: lesson.module.courseId,
      userId: ctx.userId,
      completedLessons: done,
      totalLessons: allLessons.length,
      percent: Math.round((done / Math.max(allLessons.length, 1)) * 100),
    },
  });
  await prisma.profile.updateMany({
    where: { userId: ctx.userId },
    data: { xp: { increment: lesson.xpReward } },
  });
}

export async function submitDailyChallenge(challengeId: string, answer: string) {
  const ctx = await requirePermission("learn.read");
  const challenge = await prisma.dailyChallenge.findUnique({ where: { id: challengeId } });
  if (!challenge) throw new Error("Tantangan tidak ditemukan");
  const hay = answer.toLowerCase();
  const score = hay.includes("1243") || hay.includes("wanprestasi") ? 100 : 40;
  await prisma.dailyChallengeAttempt.upsert({
    where: { challengeId_userId: { challengeId, userId: ctx.userId } },
    update: { answer, score },
    create: { challengeId, userId: ctx.userId, answer, score },
  });
  if (score >= 70) {
    await prisma.profile.updateMany({
      where: { userId: ctx.userId },
      data: { xp: { increment: challenge.xpReward } },
    });
  }
  return { score, hint: challenge.hint, sourceRef: challenge.sourceRef };
}
