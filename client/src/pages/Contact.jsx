import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

export function Contact() {
  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3">Get in Touch</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Have a question, feedback, or partnership idea? We're here to help.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-[1.5fr,1fr]">
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Send a Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input type="email" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">I am a</label>
              <select className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="student">Student</option>
                <option value="owner">Hostel Owner</option>
                <option value="admin">Administrator</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <Textarea rows={5} placeholder="Tell us how we can help..." />
            </div>
            <Button className="w-full">Send Message</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Support Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              We usually respond within 24 hours on working days. For urgent issues like payment or booking problems, mention it in the subject.
            </p>
            <div>
              <p className="font-medium text-foreground">Email</p>
              <p>support@hostelfinder.app</p>
            </div>
            <div>
              <p className="font-medium text-foreground">Phone</p>
              <p>+91-98765-43210</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
