import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FileText, Zap, Image, Layout, Download, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-lg">
            <div className="h-10 w-10 rounded-lg bg-[#364a51] flex items-center justify-center">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">NotesBlocks</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/sign-in">
              <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">Sign In</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button className="bg-[#364a51] hover:bg-[#2d3d43] text-white">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="container mx-auto px-6 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h1 className="text-6xl font-bold text-white mb-6">
                NotesBlocks
              </h1>
              <p className="text-base text-slate-400">Advanced Multisheet Notepad</p>
            </div>
            <p className="text-xl text-slate-400 mb-8">
              Create, edit, and organize your documents with a powerful canvas editor.
              Add text, shapes, images, and audio. Export to PDF or text format.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/auth/sign-up">
                <Button size="lg" className="text-lg px-8 py-6 bg-[#364a51] hover:bg-[#2d3d43] text-white">
                  Start Free Trial
                </Button>
              </Link>
              <a href="#pricing">
                <Button size="lg" className="text-lg px-8 py-6 bg-slate-700 hover:bg-slate-600 text-white border-0">
                  View Plans
                </Button>
              </a>
            </div>
            <p className="text-sm text-slate-500 mt-4">
              3-day free trial with full access. No credit card required.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-[#364a51]/30 flex items-center justify-center mx-auto mb-4">
                <Layout className="h-6 w-6 text-[#6b8a95]" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Multiple Sheets</h3>
              <p className="text-slate-400">
                Organize your work across multiple sheets within a single document.
                Add, delete, and reorder sheets with ease.
              </p>
            </div>

            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-green-600/20 flex items-center justify-center mx-auto mb-4">
                <Image className="h-6 w-6 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Rich Media Support</h3>
              <p className="text-slate-400">
                Insert images, audio clips, shapes, and text. Edit and transform objects
                with an intuitive visual editor.
              </p>
            </div>

            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-amber-600/20 flex items-center justify-center mx-auto mb-4">
                <Download className="h-6 w-6 text-amber-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Export Anywhere</h3>
              <p className="text-slate-400">
                Export your sheets as PDF with preserved layout, or extract text
                content for plain text export.
              </p>
            </div>

            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-slate-700 flex items-center justify-center mx-auto mb-4">
                <Zap className="h-6 w-6 text-slate-300" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Auto-Save</h3>
              <p className="text-slate-400">
                Never lose your work. All changes are automatically saved to the
                cloud as you type.
              </p>
            </div>

            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-slate-700 flex items-center justify-center mx-auto mb-4">
                <FileText className="h-6 w-6 text-slate-300" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Custom Page Sizes</h3>
              <p className="text-slate-400">
                Choose from preset page sizes (A4, Letter, 16:9) or create custom
                dimensions for your needs.
              </p>
            </div>

            <div className="text-center p-6 bg-slate-900 rounded-lg border border-slate-800">
              <div className="h-12 w-12 rounded-lg bg-slate-700 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-slate-300" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Secure & Private</h3>
              <p className="text-slate-400">
                Your documents are encrypted and stored securely. Only you have
                access to your content.
              </p>
            </div>
          </div>
        </section>

        <section id="pricing" className="container mx-auto px-6 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-white">Simple Pricing</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="border border-slate-800 rounded-lg p-6 bg-slate-900 shadow-sm">
                <h3 className="text-xl font-semibold mb-2 text-white">Free</h3>
                <p className="text-3xl font-bold mb-4 text-white">$0<span className="text-sm text-slate-400 font-normal">/mo</span></p>
                <ul className="space-y-2 text-sm text-slate-400 mb-6">
                  <li>✓ 10 documents</li>
                  <li>✓ 500 MB storage</li>
                  <li>✓ PDF & text export</li>
                  <li>✓ Basic shapes & images</li>
                </ul>
                <Link href="/auth/sign-up">
                  <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">Get Started</Button>
                </Link>
              </div>

              <div className="border-2 border-[#364a51] rounded-lg p-6 bg-slate-900 shadow-lg relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#364a51] text-white text-xs px-3 py-1 rounded-full">
                  Popular
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white">Pro</h3>
                <p className="text-3xl font-bold mb-4 text-white">$9.99<span className="text-sm text-slate-400 font-normal">/mo</span></p>
                <ul className="space-y-2 text-sm text-slate-400 mb-6">
                  <li>✓ Unlimited documents</li>
                  <li>✓ 5 GB storage</li>
                  <li>✓ PDF & text export</li>
                  <li>✓ Audio & video support</li>
                  <li>✓ Priority support</li>
                </ul>
                <Link href="/auth/sign-up">
                  <Button className="w-full bg-[#364a51] hover:bg-[#2d3d43] text-white">Upgrade to Pro</Button>
                </Link>
              </div>

              <div className="border border-slate-800 rounded-lg p-6 bg-slate-900 shadow-sm">
                <h3 className="text-xl font-semibold mb-2 text-white">Enterprise</h3>
                <p className="text-3xl font-bold mb-4 text-white">$29.99<span className="text-sm text-slate-400 font-normal">/mo</span></p>
                <ul className="space-y-2 text-sm text-slate-400 mb-6">
                  <li>✓ Unlimited documents</li>
                  <li>✓ 10 GB storage</li>
                  <li>✓ All Pro features</li>
                  <li>✓ Custom branding</li>
                  <li>✓ API access</li>
                </ul>
                <Link href="/auth/sign-up">
                  <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">Get Enterprise</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900 mt-20">
        <div className="container mx-auto px-6 py-8 text-center text-sm text-slate-400">
          <p>&copy; 2025 NotesBlocks. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
