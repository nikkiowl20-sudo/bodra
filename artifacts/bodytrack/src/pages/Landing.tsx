import { Link } from "wouter";
import { Activity, BarChart2, Target, Ruler } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">BodyTrack</span>
          </div>
          <div className="flex gap-3">
            <Link href="/sign-in" data-testid="link-sign-in" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/sign-up" data-testid="link-sign-up" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
          <div className="max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Activity className="w-3.5 h-3.5" />
              Your personal fitness journal
            </div>
            <h1 className="text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
              Track your body.<br />
              <span className="text-primary">Own your progress.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              Log weight, body measurements, track BMI, and visualize your fitness journey — all in one calm, focused space.
            </p>
            <Link href="/sign-up" data-testid="link-get-started-hero" className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-medium text-lg hover:opacity-90 transition-opacity shadow-md">
              Start tracking for free
            </Link>
          </div>
        </section>

        <section className="py-16 px-6 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-12 text-foreground">Everything you need to stay on track</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Activity, title: "Weight logging", desc: "Log daily weight in kg or lbs with optional notes" },
                { icon: Ruler, title: "Body measurements", desc: "Track waist, chest, arms, hips and thighs over time" },
                { icon: BarChart2, title: "Progress charts", desc: "Visualize trends with clean, beautiful line charts" },
                { icon: Target, title: "Goal tracking", desc: "Set target weight and BMI, track your progress" },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="p-6 rounded-2xl border border-border bg-background">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        © 2026 BodyTrack. Built for your health journey.
      </footer>
    </div>
  );
}
