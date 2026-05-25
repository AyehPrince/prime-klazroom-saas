import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="font-bold text-xl">Prime Klazroom</div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Sign in
          </Link>
          <Link
  href="/register"
  className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
>
  Get started
</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-block bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full mb-6">
          Built for Ghanaian schools
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-6 leading-tight">
          Manage your school <br />
          <span className="text-primary">the smart way</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-10">
          Prime Klazroom helps primary and JHS schools manage students, track attendance, record grades and generate report cards — all in one place.
        </p>
        <div className="flex items-center justify-center gap-4">
         <Link
  href="/register"
  className="bg-primary text-primary-foreground px-6 py-3 rounded-md font-medium hover:opacity-90 transition-opacity"
>
  Start for free
</Link>
<Link
  href="/login"
  className="border border-primary text-primary px-6 py-3 rounded-md font-medium hover:bg-primary/10 transition-colors text-sm"
>
  Sign in to your school
</Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center mb-4">Everything your school needs</h2>
        <p className="text-muted-foreground text-center mb-14">Designed around how Ghanaian schools actually work</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon="🎓"
            title="Student Management"
            description="Register students with full profiles — guardian contacts, medical info, documents and admission numbers."
          />
          <FeatureCard
            icon="📋"
            title="Attendance Tracking"
            description="Teachers mark attendance daily per class. View attendance rates per student and generate summaries."
          />
          <FeatureCard
            icon="📝"
            title="Grades & Assignments"
            description="Create exercises, exams and quizzes. Teachers enter scores and the system calculates averages automatically."
          />
          <FeatureCard
            icon="📊"
            title="Performance Reports"
            description="Generate printable report cards with class position, grades, attendance and teacher signatures."
          />
          <FeatureCard
            icon="🏫"
            title="Primary & JHS"
            description="Built for Class 1–6 and JHS 1–3. Organize classes by level, stage and academic term."
          />
          <FeatureCard
            icon="🔐"
            title="Role-based Access"
            description="Admins manage the school. Teachers only see their classes. Data stays secure and private."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/40 py-20 border-t">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Get started in minutes</h2>
          <p className="text-muted-foreground text-center mb-14">No technical setup required</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StepCard step="1" title="Create your school" description="Register with your school name and set up your admin account." />
            <StepCard step="2" title="Add your teachers" description="Create teacher accounts from your admin dashboard." />
            <StepCard step="3" title="Register students" description="Add students with their full details and assign them to classes." />
            <StepCard step="4" title="Start tracking" description="Teachers log in and start recording attendance and grades immediately." />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to modernize your school?</h2>
        <p className="text-muted-foreground mb-8">Join schools already using Prime Klazroom to manage their students and staff.</p>
        <Link
          href="/register"
          className="bg-primary text-primary-foreground px-8 py-3 rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          Create your school for free
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <p>© 2026 Prime Klazroom. Built for Ghanaian schools.</p>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register" className="hover:text-foreground transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="border bg-background rounded-lg p-6 space-y-3">
      <div className="text-3xl">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="text-center space-y-3">
      <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-lg font-bold mx-auto">
        {step}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}