import React, { useMemo, useState } from "react";

const sampleRequests = [
  {
    id: "PR-1042",
    title: "Figma Enterprise Renewal",
    department: "Design",
    category: "Software",
    amount: 2400,
    vendor: "Figma",
    justification: "Renew design collaboration license for team.",
  },
  {
    id: "PR-1043",
    title: "Security Assessment for New Vendor",
    department: "Engineering",
    category: "Security",
    amount: 12000,
    vendor: "SecureStack",
    justification: "Third-party security review before rollout.",
  },
  {
    id: "PR-1044",
    title: "Laptop Purchase",
    department: "Operations",
    category: "Hardware",
    amount: 1800,
    vendor: "Apple",
    justification: "New laptop for incoming employee.",
  },
];

function getApprovalFlow({ amount, category, vendor }) {
  const numericAmount = Number(amount) || 0;
  const steps = [];

  steps.push({
    name: "Manager Approval",
    owner: "Hiring / Team Manager",
    reason: "Every request begins with manager review.",
    status: "required",
  });

  if (numericAmount >= 1000) {
    steps.push({
      name: "Finance Review",
      owner: "Finance Team",
      reason: "Required for requests above $1,000.",
      status: "required",
    });
  }

  if (category === "Software" || category === "Security" || numericAmount >= 10000) {
    steps.push({
      name: "Security Review",
      owner: "Security Team",
      reason:
        category === "Security"
          ? "Security-related purchases require security sign-off."
          : "Software or higher-value purchases require security or vendor-risk review.",
      status: "required",
    });
  }

  if (numericAmount >= 5000 || category === "Services") {
    steps.push({
      name: "Legal Review",
      owner: "Legal Team",
      reason: "Contract review is required for larger purchases or service-based requests.",
      status: "required",
    });
  }

  steps.push({
    name: "Procurement Approval",
    owner: "Procurement Team",
    reason: vendor ? `Final procurement step for ${vendor}.` : "Final procurement step.",
    status: "final",
  });

  return steps;
}

function runFlowTests() {
  const tests = [
    {
      name: "Low-cost hardware request",
      input: { amount: 500, category: "Hardware", vendor: "Logitech" },
      expected: ["Manager Approval", "Procurement Approval"],
    },
    {
      name: "Software request above finance threshold",
      input: { amount: 2400, category: "Software", vendor: "Figma" },
      expected: ["Manager Approval", "Finance Review", "Security Review", "Procurement Approval"],
    },
    {
      name: "Services request triggers legal",
      input: { amount: 900, category: "Services", vendor: "Consulting Co" },
      expected: ["Manager Approval", "Legal Review", "Procurement Approval"],
    },
    {
      name: "High-value security request triggers all relevant reviews",
      input: { amount: 12000, category: "Security", vendor: "SecureStack" },
      expected: [
        "Manager Approval",
        "Finance Review",
        "Security Review",
        "Legal Review",
        "Procurement Approval",
      ],
    },
  ];

  return tests.map((test) => {
    const actual = getApprovalFlow(test.input).map((step) => step.name);
    const pass = JSON.stringify(actual) === JSON.stringify(test.expected);
    return { ...test, actual, pass };
  });
}

function SummaryBox({ label, value }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-medium text-slate-900">{value || "—"}</p>
    </div>
  );
}

function TimelineStep({ step, index, isLast }) {
  const isFinal = step.status === "final";

  return (
    <div className="relative flex gap-4">
      <div className="flex w-10 flex-col items-center">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold ${
            isFinal
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-700"
          }`}
        >
          {index + 1}
        </div>
        {!isLast && <div className="mt-2 h-full min-h-[64px] w-px bg-slate-200" />}
      </div>

      <div className="flex-1 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-900 sm:text-base">{step.name}</p>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              isFinal ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            {isFinal ? "Final" : "Required"}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">Owner: {step.owner}</p>
        <p className="mt-3 text-sm leading-6 text-slate-700">{step.reason}</p>
      </div>
    </div>
  );
}

export default function ZipSmartApprovalFlowDemo() {
  const [title, setTitle] = useState("Slack AI Assistant Subscription");
  const [vendor, setVendor] = useState("Slack");
  const [department, setDepartment] = useState("Engineering");
  const [category, setCategory] = useState("Software");
  const [amount, setAmount] = useState("8500");
  const [justification, setJustification] = useState(
    "Need centralized AI assistant for internal team productivity and support workflows."
  );
  const [submitted, setSubmitted] = useState(false);

  const request = useMemo(
    () => ({
      title,
      vendor,
      department,
      category,
      amount: Number(amount || 0),
      justification,
    }),
    [title, vendor, department, category, amount, justification]
  );

  const flow = useMemo(() => getApprovalFlow(request), [request]);
  const testResults = useMemo(() => runFlowTests(), []);
  const passingCount = testResults.filter((test) => test.pass).length;

  function handleSampleLoad(sample) {
    setTitle(sample.title);
    setVendor(sample.vendor);
    setDepartment(sample.department);
    setCategory(sample.category);
    setAmount(String(sample.amount));
    setJustification(sample.justification);
    setSubmitted(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  function handleResetPreview() {
    setSubmitted(false);
  }

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-6 shadow-sm lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Workflow Demo</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Procurement Approval Routing Demo
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              A simple procurement workflow demo that shows how purchase requests automatically route to the right stakeholders based on clear business rules.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Core value</p>
              <p className="mt-2 text-sm font-medium text-slate-900">Auto-routes approvals</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Best for</p>
              <p className="mt-2 text-sm font-medium text-slate-900">Recruiter and tech lead demos</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Logic checks</p>
              <p className="mt-2 text-sm font-medium text-slate-900">{passingCount}/{testResults.length} passing</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="space-y-6">
            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-900">Create Intake Request</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter a few request details and the approval path updates instantly.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Request Title</span>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ex: AI assistant subscription"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Vendor</span>
                    <input
                      value={vendor}
                      onChange={(e) => setVendor(e.target.value)}
                      placeholder="Vendor name"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Department</span>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                    >
                      <option>Engineering</option>
                      <option>Design</option>
                      <option>Operations</option>
                      <option>Finance</option>
                      <option>HR</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                    >
                      <option>Software</option>
                      <option>Hardware</option>
                      <option>Services</option>
                      <option>Security</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Amount ($)</span>
                    <input
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="8500"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Business Need</span>
                  <textarea
                    value={justification}
                    onChange={(e) => setJustification(e.target.value)}
                    placeholder="Briefly explain why this request is needed"
                    rows={4}
                    className="min-h-[110px] w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-400"
                  />
                </label>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    Preview Approval Flow
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPreview}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Clear Preview
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Sample Business Requests</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Use these examples to quickly demonstrate different routing outcomes.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {sampleRequests.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => handleSampleLoad(sample)}
                    className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:bg-white hover:shadow-sm"
                  >
                    <p className="text-sm font-semibold text-slate-900">{sample.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {sample.vendor} • ${sample.amount.toLocaleString()}
                    </p>
                    <p className="mt-2 text-xs text-slate-700">{sample.category}</p>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-900">Request Overview</h2>
                <p className="mt-1 text-sm text-slate-500">
                  A clean summary view that makes the request easy to understand at a glance.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryBox label="Title" value={request.title} />
                <SummaryBox label="Vendor" value={request.vendor} />
                <SummaryBox label="Department" value={request.department} />
                <SummaryBox label="Amount" value={`$${request.amount.toLocaleString()}`} />
              </div>
            </section>

            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Suggested Approval Route</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Timeline view of how the request moves through the approval process.
                  </p>
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                  {flow.length} steps
                </div>
              </div>

              {submitted ? (
                <div className="space-y-0">
                  {flow.map((step, index) => (
                    <TimelineStep
                      key={`${step.name}-${index}`}
                      step={step}
                      index={index}
                      isLast={index === flow.length - 1}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg">
                    1
                  </div>
                  <p className="font-medium text-slate-900">Complete the form and click Preview Approval Flow</p>
                  <p className="mt-2 text-sm text-slate-500">
                    The timeline keeps the UI clean while making the workflow logic visually obvious.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Routing Validation</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Lightweight checks help validate that the routing logic behaves as expected.
                  </p>
                </div>
                <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  {passingCount}/{testResults.length} passing
                </div>
              </div>

              <div className="space-y-3">
                {testResults.map((test) => (
                  <div key={test.name} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{test.name}</p>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          test.pass ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {test.pass ? "PASS" : "FAIL"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Expected: {test.expected.join(" → ")}</p>
                    <p className="mt-1 text-xs text-slate-500">Actual: {test.actual.join(" → ")}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
