import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function LearnPage() {
  const user = await requireUser();
  const courses = await prisma.course.findMany({
    include: {
      modules: { include: { lessons: true } },
      progress: { where: { userId: user.userId } },
    },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Interactive Learning</p>
        <h1 className="font-serif text-3xl">Belajar</h1>
      </div>
      {courses.map((course) => (
        <Link key={course.id} href={`/learn/${course.slug}`}>
          <Card>
            <h2 className="font-serif text-xl">{course.title}</h2>
            <p className="text-sm text-mist">{course.description}</p>
            <div className="mt-3 h-2 rounded-full bg-navy/10">
              <div className="h-full rounded-full bg-gold" style={{ width: `${course.progress[0]?.percent ?? 0}%` }} />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
