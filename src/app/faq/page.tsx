import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { HelpCircle, ChevronRight, MessageSquare } from "lucide-react";

export const revalidate = 0;

export default async function FAQPage() {
  let faqs: any[] = [];
  try {
    faqs = await prisma.faq.findMany({
      where: { isPublished: true },
      orderBy: { order: "asc" },
    });
  } catch (e) {
    console.error(e);
  }

  // Group by category
  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            Knowledge Center
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Everything you need to understand regarding the XRV platform, token utility, and real estate offerings.
          </p>
        </div>

        <div className="space-y-12">
          {categories.map((cat) => (
            <div key={cat} className="space-y-4">
              <h2 className="text-xl font-bold text-brand-sky border-b border-slate-800 pb-2">
                {cat} Questions
              </h2>
              <div className="space-y-3">
                {faqs
                  .filter((f) => f.category === cat)
                  .map((faq) => (
                    <details
                      key={faq.id}
                      className="group p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition"
                    >
                      <summary className="flex items-center justify-between font-semibold text-white cursor-pointer list-none text-sm sm:text-base">
                        <span>{faq.question}</span>
                        <ChevronRight className="w-4 h-4 text-brand-sky group-open:rotate-90 transition-transform shrink-0 ml-4" />
                      </summary>
                      <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Contact prompt */}
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-4">
          <h3 className="text-lg font-bold text-white">Have a question not listed here?</h3>
          <p className="text-xs text-slate-400">
            Our support desk is ready to answer inquiries regarding ecosystem participation.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-blue-600 transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Submit a Support Inquiry</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
