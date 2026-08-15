import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { completeLesson } from "@/server/learn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const course = await prisma.course.findFirst({
    where: { slug },
    include: { modules: { include: { lessons: true, quizzes: { include: { questions: true } } }, orderBy: { sortOrder: "asc" } } },
  });
  if (!course) notFound();

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">{course.title}</h1>
      {course.modules.map((mod) => (
        <Card key={mod.id}>
          <h2 className="font-serif text-xl">{mod.title}</h2>
          <div className="mt-3 space-y-3">
            {mod.lessons.map((lesson) => (
              <div key={lesson.id} className="rounded-xl bg-ivory p-3">
                <h3 className="font-medium">{lesson.title}</h3>
                <p className="mt-1 text-sm leading-6">{lesson.content}</p>
                <p className="mt-1 text-xs text-mist">{lesson.durationMin} menit · +{lesson.xpReward} XP</p>
                <form
                  action={async () => {
                    "use server";
                    await completeLesson(lesson.id);
                  }}
                >
                  <Button type="submit" variant="outline" className="mt-2">
                    Tandai selesai
                  </Button>
                </form>
              </div>
            ))}
            {mod.quizzes.map((quiz) => (
              <div key={quiz.id} className="text-sm text-mist">
                Kuis: {quiz.title} ({quiz.questions.length} soal) — untuk {user.name}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
