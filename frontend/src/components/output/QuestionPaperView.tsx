"use client";

import { useRef, useState } from "react";
import { DifficultyBadge } from "./DifficultyBadge";
import { DownloadIcon, RefreshIcon } from "@/components/ui/icons";
import type { QuestionPaper } from "@/types";

interface Props {
  paper: QuestionPaper;
  showAnswerKey?: boolean;
  onRegenerate?: () => void;
  regenerating?: boolean;
}

export function QuestionPaperView({
  paper,
  showAnswerKey = true,
  onRegenerate,
  regenerating,
}: Props) {
  const paperRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    if (!paperRef.current) return;
    setDownloading(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);
      const canvas = await html2canvas(paperRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * imgW) / canvas.width;

      let heightLeft = imgH;
      let position = 0;
      pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
      heightLeft -= pageH;
      while (heightLeft > 0) {
        position = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgW, imgH);
        heightLeft -= pageH;
      }
      pdf.save(`${paper.subject || "question-paper"}-${paper.classGrade || ""}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Failed to generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-[1103px] mx-auto">
      {/* Action bar — dark pill matching Figma "AI Teacher's Toolkit" output bar */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 no-print">
        <div>
          <h2 className="text-[20px] font-bold text-ink-900 tracking-figma leading-[1.4]">
            Generated Question Paper
          </h2>
          <p className="text-[14px] text-ink-700 tracking-figma">
            Review before sharing with students.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={regenerating}
              className="btn-secondary"
            >
              <RefreshIcon size={14} />
              {regenerating ? "Regenerating..." : "Regenerate"}
            </button>
          )}
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="btn-primary"
          >
            <DownloadIcon size={14} />
            {downloading ? "Preparing..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Paper — clean white sheet, Georgia for the paper itself (exam paper style) */}
      <div
        ref={paperRef}
        className="bg-white rounded-card p-6 sm:p-10 shadow-md max-w-[820px] mx-auto"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        <header className="text-center mb-5 pb-4 border-b border-ink-900/10">
          <h1 className="text-[1.45rem] font-bold text-ink-900 mb-1">
            {paper.schoolName}
          </h1>
          <p className="text-[0.95rem] text-ink-700 font-semibold">
            Subject: {paper.subject}
          </p>
          <p className="text-[0.95rem] text-ink-700 font-semibold">
            Class: {paper.classGrade}
          </p>
        </header>

        <div className="flex flex-wrap items-center justify-between text-[0.85rem] text-ink-900 mb-3">
          <span><strong>Time Allowed:</strong> {paper.timeAllowed}</span>
          <span><strong>Maximum Marks:</strong> {paper.maximumMarks}</span>
        </div>

        <p className="text-[0.82rem] text-ink-700 italic mb-5">
          All questions are compulsory unless stated otherwise.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 mb-7 text-[0.88rem]">
          <div className="flex items-end gap-2">
            <span className="font-semibold text-ink-900">Name:</span>
            <span className="flex-1 border-b border-ink-900/40 h-5" />
          </div>
          <div className="flex items-end gap-2">
            <span className="font-semibold text-ink-900">Roll Number:</span>
            <span className="flex-1 border-b border-ink-900/40 h-5" />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2">
            <span className="font-semibold text-ink-900">Class &amp; Section:</span>
            <span className="flex-1 border-b border-ink-900/40 h-5 max-w-[200px]" />
          </div>
        </div>

        {paper.sections.map((section) => (
          <section key={section.id} className="mb-7">
            <h2 className="text-center text-[1.05rem] font-bold text-ink-900 mb-1 uppercase tracking-wider">
              {section.title}
            </h2>
            <p className="text-center text-[0.85rem] text-ink-700 italic mb-4">
              {section.instruction}
            </p>
            <ol className="space-y-3 text-[0.9rem] text-ink-900 leading-relaxed list-decimal pl-6">
              {section.questions.map((q) => (
                <li key={q.id} className="pl-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <DifficultyBadge difficulty={q.difficulty} />
                    <span className="flex-1 min-w-[200px]">{q.text}</span>
                    <span className="text-[0.78rem] text-ink-700 font-semibold whitespace-nowrap">
                      [{q.marks} {q.marks === 1 ? "Mark" : "Marks"}]
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <p className="text-center text-[0.9rem] font-bold text-ink-900 mt-6 mb-2">
          — End of Question Paper —
        </p>

        {showAnswerKey &&
          paper.sections.some((s) => s.questions.some((q) => q.answer)) && (
            <div className="mt-8 pt-6 border-t-2 border-ink-900/20">
              <h2 className="text-[1.1rem] font-bold text-ink-900 mb-3">
                Answer Key
              </h2>
              {paper.sections.map((section) => (
                <div key={`ans-${section.id}`} className="mb-5">
                  <h3 className="font-semibold text-ink-900 text-[0.92rem] mb-2">
                    {section.title}
                  </h3>
                  <ol className="space-y-2 text-[0.85rem] text-ink-700 list-decimal pl-6">
                    {section.questions.map((q) => (
                      <li key={`ans-${q.id}`}>{q.answer || "—"}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
