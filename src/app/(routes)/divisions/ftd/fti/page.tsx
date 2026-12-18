"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  BookOpen,
  CheckCircle,
  ChevronDown,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  MessagesSquare,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DocumentPicker,
  type PickerGroup,
} from "@/components/division/document-picker";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import {
  INPUT_LIMITS,
  validateDateString,
  validateName,
  validateText,
  validateUrl,
  validationMessage,
} from "@/lib/validation";
import {
  handOffAndOpenForumPost,
  handOffForumPost,
} from "@/app/helpers/forumHandoff";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import { useMedic } from "@/app/context/MedicContext";
import { DIVISIONS } from "@/configs/roles";
import { DiscussionBoardComposer } from "@/components/discussion-board-composer";
import { EmployeeNameInput } from "@/components/employees/employee-name-input";

import {
  generateCertificationPaperwork,
  generateDivisionalFile,
  generateTrainerInfoBBCode,
} from "@/components/employee-stats/lib/generate-fti-certification-bbcode";
import { QuizMarking } from "@/app/(routes)/divisions/ftd/fti/components/quiz-marking";

/* ------------------------------------------------------------------ */
/*  Form persistence key                                                */
/* ------------------------------------------------------------------ */

const FORM_KEY = "fti-certification-form-v1";

/* ------------------------------------------------------------------ */
/*  In-page cards                                                       */
/* ------------------------------------------------------------------ */

type FtiTool =
  | "phase-notes"
  | "quiz"
  | "ftdInstructorBoard";

const FTI_GROUPS: readonly PickerGroup<FtiTool>[] = [
  {
    label: "Run the training",
    hint: "Phase notes for the session, and marking an EMR's quiz.",
    documents: [
      {
        value: "phase-notes",
        label: "Phase Notes",
        hint: "Phase 1 and Phase 2 notes, plus the FTO certification paperwork.",
        icon: BookOpen,
      },
      {
        value: "quiz",
        label: "Quiz Marking",
        hint: "Mark a submitted quiz against the answer sheet - the results email builds itself.",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    label: "Post on the board",
    hint: "FTD instructors' discussion topic - open a thread on the board.",
    documents: [
      {
        value: "ftdInstructorBoard",
        label: "FTD Instructor Discussion Board",
        hint: "Open a topic in the instructors' board.",
        icon: MessagesSquare,
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Collapsible section                                                 */
/* ------------------------------------------------------------------ */

function Collapsible({
  label,
  defaultOpen = false,
  children,
}: {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <details className="border border-border/40 rounded-xl group" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium cursor-pointer hover:bg-surface-hover/40 transition-colors rounded-xl list-none">
        <span>{label}</span>
        <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-0 -rotate-90 text-muted-foreground" />
      </summary>
      <div className="px-5 pb-5 pt-1 border-t border-border/30">{children}</div>
    </details>
  );
}

/* ------------------------------------------------------------------ */
/*  Phase note content (read-only)                                     */
/* ------------------------------------------------------------------ */

function PhaseOneNotes() {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none space-y-3 text-sm">
      <p className="italic text-center">
        To start off, rename your unit into <b>FTD-XXZ</b> and have the trainee join it.
      </p>

      <div>
        <h4 className="font-semibold text-[#800000] dark:text-rose-300">1. Three Pillars of Training</h4>
        <p>Explain the Three Pillars in detail:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <b>Effort</b> - Putting effort into the training session is essential. The
            motivation behind the effort is equally important, EMRs can and will pick up on
            lack of effort or motivation.
          </li>
          <li>
            <b>Time</b> - EMRs have ample time to undergo their training (4 weeks) - ensure
            that the EMR is given a chance to learn, to digest and to understand the material.
            If an EMR seems to be rushing through training, reminding them that they have
            ample time is quite beneficial. Rushing only harms the digestion of the
            information provided through training.
          </li>
          <li>
            <b>Patience</b> - As an FTO, getting frustrated by the EMR is something that
            should be avoided. The EMR is in their training phase, and thus they would be
            sensitive to any frustration if they pick up on it.
          </li>
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-[#800000] dark:text-rose-300">2. Documentation</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Teach the FTO trainee where to find the following:
            <ul className="list-disc pl-5 mt-1 space-y-0.5">
              <li>FT Handbook (so they can learn from it and reference it when necessary)</li>
              <li>General LSEMS Handbook (so they can direct EMRs to it)</li>
              <li>Student Profiles (for both regular &amp; reinstatement profiles)</li>
              <li>Student Area</li>
              <li>Public Civilian Ride-Along section</li>
            </ul>
          </li>
          <li>Direct the FTO trainee to the EMR Student Profiles.</li>
          <li>
            Direct the FTO trainee to the{" "}
            <a
              href="https://gov.eclipse-rp.net/viewforum.php?f=1161"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              FTO Student Profiles
            </a>.
          </li>
          <li>
            Go over <b>all</b> of the Regular EMR Profile, and cover from{" "}
            <b>Introduction</b> to <b>Certification</b>. Simply go through it and{" "}
            <b>emphasize</b> anything that may be important (usually bolded), you do not need
            to &quot;teach&quot; it to them. (If you think they got it, just skip this part.)
          </li>
          <li>Next, go over the Reinstatement EMR Profile in the same manner.</li>
          <li>
            Do a review of the Handbook with the FTO trainee, explain that the Training
            Profiles and the Handbook are tied together at times so cross-referencing should
            happen.
          </li>
          <li>
            Finally, show the FTO trainee the{" "}
            <b>the LSEMS application</b>{" "}
            and explain how it can be used to easily access the necessary FTD resources and
            information while training.
          </li>
        </ul>
      </div>
    </div>
  );
}

function PhaseTwoNotes() {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none space-y-3 text-sm">
      <ul className="list-disc pl-5 space-y-2">
        <li>
          This is where the FTO trainee&apos;s ability to <b>&quot;teach&quot;</b> is
          observed by you, the FTI.
        </li>
        <li>
          Pick any of the phases, then pretend you are a clueless EMR and have the FTO
          trainee &quot;teach&quot; the phase to you.
        </li>
        <li>
          The FTO trainee does <b>not</b> need to complete an entire phase. They only need to
          demonstrate enough of it for the FTI to properly evaluate their ability to teach,
          explain information, and answer questions.
        </li>
        <li>
          Try to be creative. Ask silly questions, make some intentional mistakes, etc. You
          want to fully take on the &quot;EMR&quot; role during this part.
        </li>
        <li>
          The &quot;ride-along&quot; portions should be skipped, but{" "}
          <i>
            <b>
              <u>everything else</u>
            </b>
          </i>{" "}
          relevant to the selected portion should be demonstrated if deemed necessary.
        </li>
        <li>
          Once you are satisfied with their training and have properly evaluated their
          performance, ensure the FTO trainee submits the correct paperwork in the{" "}
          <a
            href="https://gov.eclipse-rp.net/viewtopic.php?t=53452"
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-700 underline"
          >
            Practice Student Profile (link)
          </a>
          .
        </li>
        <li>
          Confirm that the FTO trainee has filled out all the required fields, such as 10-15s
          and subjects to focus on. The notes are optional but encouraged.
        </li>
        <li>
          Remind them that at the end of every piece of paperwork, there is a link they must
          click and fill out for Field Training Sessions. This is <b>mandatory</b>. For ease
          of access, all of this is available in the LSEMS application.
        </li>
        <li>
          Please reach out to the Head of FTD, or if they are unavailable, any Command+
          member to have them added to the Field Training Session Report Form, as they are not
          added automatically.
        </li>
        <li>
          Explain the importance of filling out Field Training Session reports correctly and
          walk them through the form, emphasizing that these reports are <b>mandatory</b> for
          all training sessions.
        </li>
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function FtiPage() {
  /* ---- In-page cards ---- */
  // Nothing is picked for the member: the page opens on the cards and the
  // content appears only once one is chosen - the same flow BLS and RED run.
  const [picked, setPicked] = useState<FtiTool | null>(null);

  /* ---- The member's own details, straight from the Staff Page ---- */
  const { medicCredentials, divisionRanks } = useMedic();
  const sigName = medicCredentials.name;
  const sigRank = medicCredentials.rank;
  const ftdRank = divisionRanks[DIVISIONS.ftd.label] || "";
  const signature = medicCredentials.signature;

  /* ---- Per-page form state ---- */
  // The FTO's own profile post, pasted once per student and reused for every
  // phase's paperwork - so the open button next to Copy Certification Paperwork
  // knows where the certification belongs.
  const [ftoProfileLink, setFtoProfileLink] = useLocalStorage<string>(
    "fti-fto-profile-link",
    "",
  );
  const [ftoLookupName, setFtoLookupName] = useLocalStorage<string>(
    "fti-fto-lookup-name",
    "",
  );
  const [certificateLink, setCertificateLink] = useLocalStorage<string>(
    "fti-certificate-link",
    "",
  );
  const [completedChecklist, setCompletedChecklist] = useLocalStorage<string[]>(
    "fti-completion-checklist",
    [],
  );
  const [certificateLinkError, setCertificateLinkError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedForm, setSavedForm] = useLocalStorage(FORM_KEY, {
    studentName: "",
    studentRank: "",
    certifiedBy: "",
    completionDate: "",
    answer1: "",
    answer2: "",
    answer3: "",
    answer4: "",
    answer5: "",
  });

  // The fields read straight off the stored form and write back one at a time.
  // Giving each its own `useState` and persisting those lost the stored answers:
  // the mount pass wrote the empty defaults over them before they were applied.
  // Wrapped so an effect can depend on it (exhaustive-deps sees a fresh
  // function identity every render otherwise).
  const setField = useCallback(
    (
      field:
        | "studentName"
        | "studentRank"
        | "certifiedBy"
        | "completionDate"
        | "answer1"
        | "answer2"
        | "answer3"
        | "answer4"
        | "answer5",
      value: string,
    ) => setSavedForm((prev) => ({ ...prev, [field]: value })),
    [setSavedForm],
  );

  const studentName = savedForm.studentName;
  const studentRank = savedForm.studentRank;
  const certifiedBy = savedForm.certifiedBy;
  const completionDate = savedForm.completionDate;
  const answer1 = savedForm.answer1;
  const answer2 = savedForm.answer2;
  const answer3 = savedForm.answer3;
  const answer4 = savedForm.answer4;
  const answer5 = savedForm.answer5;

  const setStudentName = (value: string) => setField("studentName", value);
  const setStudentRank = (value: string) => setField("studentRank", value);
  const setCertifiedBy = (value: string) => setField("certifiedBy", value);
  const setCompletionDate = (value: string) =>
    setField("completionDate", value);
  const setAnswer1 = (value: string) => setField("answer1", value);
  const setAnswer2 = (value: string) => setField("answer2", value);
  const setAnswer3 = (value: string) => setField("answer3", value);
  const setAnswer4 = (value: string) => setField("answer4", value);
  const setAnswer5 = (value: string) => setField("answer5", value);

  /* Auto-fill certifiedBy from the Staff Page whenever it has something to
   * offer and the field is empty - re-running until it can write, because the
   * provider hydrates a render after this page mounts. */
  useEffect(() => {
    const staffFull = [sigRank, sigName].filter(Boolean).join(" ");
    if (!staffFull || certifiedBy) return;
    setField("certifiedBy", staffFull);
  }, [sigRank, sigName, certifiedBy, setField]);

  /* ---- BBCode generation ---- */
  const certifierRank = ftdRank ? `${sigRank} | ${ftdRank}` : sigRank;

  const certValues = useMemo(
    () => ({
      studentName,
      studentRank,
      certifierName: sigName,
      certifierRank,
      certifiedBy,
      signature,
      completionDate,
      answer1,
      answer2,
      answer3,
      answer4,
      answer5,
    }),
    [studentName, studentRank, sigName, certifierRank, certifiedBy, signature, completionDate, answer1, answer2, answer3, answer4, answer5],
  );

  const certBBCode = useMemo(
    () => generateCertificationPaperwork(certValues),
    [certValues],
  );

  const divisionalBBCode = useMemo(
    () => generateDivisionalFile(certValues),
    [certValues],
  );

  const trainerInfoBBCode = useMemo(
    () => generateTrainerInfoBBCode({ certifiedBy, completionDate }),
    [certifiedBy, completionDate],
  );
  const personnelAdjustmentBBCode = useMemo(
    () =>
      `[url=${certificateLink.trim()}]Field Training Officer -> ${completionDate.trim()}[/url]`,
    [certificateLink, completionDate],
  );

  /* ---- Copy helpers ---- */
  // Every one of these is a GOV post - trainer info, certification paperwork and
  // the divisional file all get pasted into an FTO's profile - so the browser
  // extension is handed the body and fills whichever editor opens next.
  const lastCopyRef = useRef<{ post: { feature: string }; text: string } | null>(
    null,
  );

  const validateTrainerInfo = () => {
    const nextErrors: Record<string, string> = {};
    const certifiedError = validationMessage(
      validateName(certifiedBy, "Certified by"),
    );
    if (certifiedError) nextErrors.certifiedBy = certifiedError;
    const dateError = validationMessage(
      validateDateString(completionDate, "Date of completion"),
    );
    if (dateError) nextErrors.completionDate = dateError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(Object.values(nextErrors)[0]);
      return false;
    }
    return true;
  };

  const copyPersonnelAdjustment = () => {
    const linkResult = validateUrl(certificateLink, "Certificate link");
    const linkError = validationMessage(linkResult);
    const dateError = validationMessage(
      validateDateString(completionDate, "Date of completion"),
    );
    setCertificateLinkError(linkError ?? "");
    if (linkError || dateError) {
      toast.error(linkError || dateError);
      return;
    }
    copyToClipboard(personnelAdjustmentBBCode, "Personnel file adjustment");
  };

  const toggleChecklistItem = (id: string) => {
    setCompletedChecklist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const validateCertification = () => {
    const nextErrors: Record<string, string> = {};
    const studentError = validationMessage(
      validateName(studentName, "Student name"),
    );
    if (studentError) nextErrors.studentName = studentError;
    const rankError = validationMessage(
      validateName(studentRank, "Student rank"),
    );
    if (rankError) nextErrors.studentRank = rankError;
    const certifiedError = validationMessage(
      validateName(certifiedBy, "Certified by"),
    );
    if (certifiedError) nextErrors.certifiedBy = certifiedError;
    const dateError = validationMessage(
      validateDateString(completionDate, "Date of completion"),
    );
    if (dateError) nextErrors.completionDate = dateError;
    const signatureError = validationMessage(
      validateText(signature, "Your saved signature", {
        required: false,
        max: 500,
      }),
    );
    if (signatureError) nextErrors.signature = signatureError;
    for (const [key, answer] of [
      ["answer1", answer1],
      ["answer2", answer2],
      ["answer3", answer3],
      ["answer4", answer4],
      ["answer5", answer5],
    ] as const) {
      const answerError = validationMessage(
        validateText(answer, `Answer ${key.slice(-1)}`, {
          max: INPUT_LIMITS.notes,
          multiline: true,
        }),
      );
      if (answerError) nextErrors[key] = answerError;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(Object.values(nextErrors)[0]);
      return false;
    }
    return true;
  };

  const copyToClipboard = async (text: string, label: string) => {
    const post = { feature: `the FTI ${label.toLowerCase()} card` };
    const handedOff = handOffForumPost(post, text);
    lastCopyRef.current = { post, text };
    try {
      await navigator.clipboard.writeText(text);
      toast.success(
        handedOff
          ? `${label} copied - press Alt+Shift+F on the GOV page to put it in`
          : `${label} copied to clipboard`
      );
    } catch {
      toast.error("Couldn't copy to clipboard - check browser permissions.");
    }
  };

  // Opening the profile is the other half of those copies: it hands the page the
  // body Copy was pressed for last, marked, so the profile pastes it in once.
  // Nothing copied yet means there is nothing to paste, so it only opens.
  const openFtoProfile = () => {
    const linkError = validationMessage(
      validateUrl(ftoProfileLink, "FTO profile link"),
    );
    if (linkError) {
      setErrors((prev) => ({ ...prev, ftoProfileLink: linkError }));
      toast.error(linkError);
      return;
    }
    setErrors((prev) => ({ ...prev, ftoProfileLink: "" }));
    const url = ftoProfileLink.trim();
    const last = lastCopyRef.current;
    if (last) handOffAndOpenForumPost({ ...last.post, url }, last.text);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Content only: the FTD section layout owns the container and the heading.
  return (
    <div className="space-y-6">

      {/* ---- What are you working on? - one card per tool ---- */}
      <DocumentPicker
        groups={FTI_GROUPS}
        value={picked}
        onChange={setPicked}
        legend="What are you working on?"
      />

      {picked === "phase-notes" ? (
        <>
        {/* ---- Phase Notes ---- */}
        <Card>
          <CardHeader>
            <CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              Phase Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Collapsible label="Phase 1 - Overview">
              <PhaseOneNotes />
            </Collapsible>
            <Collapsible label="Phase 2 - Evaluation">
              <PhaseTwoNotes />
            </Collapsible>
          </CardContent>
        </Card>

        {/* ---- Trainer Information ---- */}
        <Card>
          <CardHeader>
            <CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
              Trainer Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fti-certified-by" className="text-xs text-muted-foreground">Certified by</Label>
                <Input
                  id="fti-certified-by"
                  value={certifiedBy}
                  maxLength={INPUT_LIMITS.name}
                  aria-invalid={Boolean(errors.certifiedBy) || undefined}
                  onChange={(e) => setCertifiedBy(e.target.value)}
                  placeholder="Rank Fname Lname"
                />
                <FieldError message={errors.certifiedBy} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fti-completion-date" className="text-xs text-muted-foreground">
                  Date of Completion
                </Label>
                <Input
                  id="fti-completion-date"
                  value={completionDate}
                  maxLength={INPUT_LIMITS.short}
                  aria-invalid={Boolean(errors.completionDate) || undefined}
                  onChange={(e) => setCompletionDate(e.target.value)}
                  placeholder="DD/MMM/YYYY"
                />
                <FieldError message={errors.completionDate} />
              </div>
            </div>

            <Button
              size="sm"
              onClick={() => {
                if (validateTrainerInfo()) {
                  copyToClipboard(trainerInfoBBCode, "Trainer info");
                }
              }}
              className="px-4 mt-3"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Trainer Info
            </Button>
          </CardContent>
        </Card>

        {/* ---- Paperwork ---- */}
        <Card>
          <CardHeader>
            <CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
              Paperwork
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* ---- FTO Certification Paperwork ---- */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold">
                FTO Certification Paperwork - FTO Profile
              </h3>

              {/* Student details needed for the paperwork */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fti-student-name" className="text-xs text-muted-foreground">Student Name</Label>
                  <EmployeeNameInput
                    id="fti-student-name"
                    value={studentName}
                    maxLength={INPUT_LIMITS.name}
                    aria-invalid={Boolean(errors.studentName) || undefined}
                    onChange={setStudentName}
                    placeholder="Fname Lname"
                  />
                  <FieldError message={errors.studentName} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fti-student-rank" className="text-xs text-muted-foreground">Student Rank</Label>
                  <Input
                    id="fti-student-rank"
                    value={studentRank}
                    maxLength={INPUT_LIMITS.short}
                    aria-invalid={Boolean(errors.studentRank) || undefined}
                    onChange={(e) => setStudentRank(e.target.value)}
                    placeholder="EMR"
                  />
                  <FieldError message={errors.studentRank} />
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Fill in the five evaluation answers below. Signature, your name and rank come from your Staff Page.
              </p>

              <div className="grid gap-4 sm:grid-cols-1">
                <div className="space-y-1.5">
                  <Label htmlFor="fti-answer-1" className="text-xs text-muted-foreground">
                    1. Did the student FTO understand the meaning behind the three pillars of
                    training clearly?
                  </Label>
                  <Textarea
                    id="fti-answer-1"
                    value={answer1}
                    maxLength={INPUT_LIMITS.notes}
                    aria-invalid={Boolean(errors.answer1) || undefined}
                    onChange={(e) => setAnswer1(e.target.value)}
                    placeholder="Your answer..."
                    rows={2}
                  />
                  <FieldError message={errors.answer1} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fti-answer-2" className="text-xs text-muted-foreground">
                    2. Was the student FTO able to navigate to the 5 listed sections?
                  </Label>
                  <Textarea
                    id="fti-answer-2"
                    value={answer2}
                    maxLength={INPUT_LIMITS.notes}
                    aria-invalid={Boolean(errors.answer2) || undefined}
                    onChange={(e) => setAnswer2(e.target.value)}
                    placeholder="Your answer..."
                    rows={2}
                  />
                  <FieldError message={errors.answer2} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fti-answer-3" className="text-xs text-muted-foreground">
                    3. Was the student FTO able to chew through everything in the Regulations
                    Section of the FT Handbook?
                  </Label>
                  <Textarea
                    id="fti-answer-3"
                    value={answer3}
                    maxLength={INPUT_LIMITS.notes}
                    aria-invalid={Boolean(errors.answer3) || undefined}
                    onChange={(e) => setAnswer3(e.target.value)}
                    placeholder="Your answer..."
                    rows={2}
                  />
                  <FieldError message={errors.answer3} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fti-answer-4" className="text-xs text-muted-foreground">
                    4. Did the student FTO successfully deliver the training phases in their
                    certification?
                  </Label>
                  <Textarea
                    id="fti-answer-4"
                    value={answer4}
                    maxLength={INPUT_LIMITS.notes}
                    aria-invalid={Boolean(errors.answer4) || undefined}
                    onChange={(e) => setAnswer4(e.target.value)}
                    placeholder="Your answer..."
                    rows={2}
                  />
                  <FieldError message={errors.answer4} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fti-answer-5" className="text-xs text-muted-foreground">
                    5. Are you confident that the student FTO will be able to train an EMR?
                  </Label>
                  <Textarea
                    id="fti-answer-5"
                    value={answer5}
                    maxLength={INPUT_LIMITS.notes}
                    aria-invalid={Boolean(errors.answer5) || undefined}
                    onChange={(e) => setAnswer5(e.target.value)}
                    placeholder="Your answer..."
                    rows={2}
                  />
                  <FieldError message={errors.answer5} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fti-employee-lookup" className="text-xs text-muted-foreground">
                  Find employee
                </Label>
                <EmployeeNameInput
                  id="fti-employee-lookup"
                  value={ftoLookupName}
                  maxLength={INPUT_LIMITS.name}
                  onChange={setFtoLookupName}
                  onEmployeeSelect={(employee) =>
                    setFtoProfileLink(employee.personnelFileUrl)
                  }
                  placeholder="Search employee to fill their personnel file link"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fti-profile-link" className="text-xs text-muted-foreground">
                  FTO Profile Link
                </Label>
                <Input
                  id="fti-profile-link"
                  value={ftoProfileLink}
                  maxLength={INPUT_LIMITS.url}
                  aria-invalid={Boolean(errors.ftoProfileLink) || undefined}
                  onChange={(e) => setFtoProfileLink(e.target.value)}
                  placeholder="Paste the FTO's student profile post URL"
                  className="border-border bg-surface-hover text-foreground placeholder:text-muted-foreground"
                />
                <FieldError message={errors.ftoProfileLink} />
                <p className="text-xs text-muted-foreground">
                  The profile this certification paperwork belongs in - Open FTO
                  Profile opens it.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    if (validateCertification()) {
                      copyToClipboard(certBBCode, "Certification paperwork");
                    }
                  }}
                  className="px-6"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Certification Paperwork
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!ftoProfileLink.trim()}
                  onClick={openFtoProfile}
                  className="px-6"
                  title={
                    ftoProfileLink.trim()
                      ? "Opens this FTO's profile post"
                      : "Paste the FTO Profile Link above first"
                  }
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open FTO Profile
                </Button>
              </div>
            </div>

            {/* ---- Divider ---- */}
            <hr className="border-border/50" />

            {/* ---- Divisional File ---- */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                FTO Student Passed Paperwork - Divisional File
              </h3>
              <p className="text-xs text-muted-foreground">
                This is auto-generated from the student name, completion date, and your shared
                signature.
              </p>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    if (validateCertification()) {
                      copyToClipboard(divisionalBBCode, "Divisional file");
                    }
                  }}
                  className="px-6"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Certificate for Divisional File
                </Button>
                <Button asChild variant="outline" size="sm" className="px-6">
                  <a
                    href="https://gov.eclipse-rp.net/viewforum.php?f=4155"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Divisional Personnel Files
                  </a>
                </Button>
              </div>
            </div>
            <div className="space-y-4 rounded-xl border border-border/50 bg-background/40 p-4">
              <div>
                <h3 className="text-sm font-semibold">Certification follow-up</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Complete these roster and personnel-file updates after posting the certificate.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border border-border/50 p-3 text-sm">
                  <Checkbox
                    id="fti-check-roster"
                    checked={completedChecklist.includes("instructor-roster")}
                    onCheckedChange={() => toggleChecklistItem("instructor-roster")}
                    className="mt-0.5"
                  />
                  <label htmlFor="fti-check-roster" className="min-w-0 flex-1 cursor-pointer">
                    <span className="block font-medium">FTD roster</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Add the newly certified FTO to the roster.
                    </span>
                  </label>
                  <a
                    href="https://gov.eclipse-rp.net/posting.php?mode=edit&p=126130"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-medium text-primary hover:underline"
                  >
                    Edit roster
                  </a>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-border/50 p-3 text-sm">
                  <Checkbox
                    id="fti-check-divisional-certificate"
                    checked={completedChecklist.includes("divisional-certificate")}
                    onCheckedChange={() =>
                      toggleChecklistItem("divisional-certificate")
                    }
                    className="mt-0.5"
                  />
                  <label htmlFor="fti-check-divisional-certificate" className="cursor-pointer">
                    <span className="block font-medium">Post the certificate under their Divisional Profile</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Use “Copy Certificate for Divisional File” above, then post it in the Divisional Personnel Files.
                    </span>
                  </label>
                </div>
                <div className="rounded-lg border border-border/50 p-3">
                  <div className="flex items-start gap-3 text-sm">
                    <Checkbox
                      id="fti-check-personnel-adjustment"
                      checked={completedChecklist.includes("personnel-adjustment")}
                      onCheckedChange={() =>
                        toggleChecklistItem("personnel-adjustment")
                      }
                      className="mt-0.5"
                    />
                    <label htmlFor="fti-check-personnel-adjustment" className="cursor-pointer">
                      <span className="block font-medium">Update their personnel file</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Add the certificate link under Divisional Adjustments.
                      </span>
                    </label>
                  </div>
                  <div className="mt-3 space-y-2">
                    <Label htmlFor="fti-certificate-link" className="text-xs text-muted-foreground">
                      Certificate link under the Divisional Profile
                    </Label>
                    <Input
                      id="fti-certificate-link"
                      type="url"
                      value={certificateLink}
                      maxLength={INPUT_LIMITS.url}
                      aria-invalid={Boolean(certificateLinkError) || undefined}
                      onChange={(event) => {
                        setCertificateLink(event.target.value);
                        setCertificateLinkError("");
                      }}
                      placeholder="Paste the posted certificate URL"
                    />
                    <FieldError message={certificateLinkError} />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={!certificateLink.trim() || !completionDate.trim()}
                        onClick={copyPersonnelAdjustment}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Personnel Adjustment
                      </Button>
                      <code className="break-all text-xs text-muted-foreground">
                        [url=Certificate URL]Field Training Officer -&gt; {completionDate || "Completion date"}[/url]
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        </>
      ) : picked === "quiz" ? (
        /* ---- Quiz Marking ---- */
        <QuizMarking />
      ) : picked === "ftdInstructorBoard" ? (
        /* The instructors' board gets its own card: it is not notes and not a
           form, so it is offered beside them rather than under one of them. */
        <DiscussionBoardComposer boardKey="ftdInstructorBoard" />
      ) : null}
    </div>
  );
}
