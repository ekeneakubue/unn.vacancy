import type { Metadata } from "next";
import Link from "next/link";
import { documents } from "@/app/apply/form-config";
import { Icon } from "../../../_components/icons";
import { Card, PageHeader } from "../../_components/ui";
import { StorageStatus } from "./storage-status";

export const metadata: Metadata = { title: "Uploads" };

const rules = [
  "The bucket stays private. Files are never given a public URL.",
  "The browser uploads each file with a short-lived signed link.",
  "The server checks the document type, size and file signature after upload.",
  "Staff can open a document only after sign-in is connected, and only through a short-lived download link.",
];

export default function UploadsSettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-unn-950/60 hover:text-unn-950"
        >
          <Icon name="arrowLeft" className="size-4" />
          All Settings
        </Link>
        <div className="mt-3">
          <PageHeader
            title="Uploads"
            description="Applicant documents are stored in a private Cloudflare R2 bucket."
          />
        </div>
      </div>

      <StorageStatus />

      <Card className="overflow-hidden">
        <div className="border-b border-unn-950/10 px-5 py-4">
          <h2 className="font-semibold">Accepted documents</h2>
          <p className="mt-1 text-sm text-unn-950/55">These limits are enforced before a file is stored.</p>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-unn-950/10 text-xs uppercase tracking-wider text-unn-950/45">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Document</th>
                <th scope="col" className="px-5 py-3 font-semibold">Formats</th>
                <th scope="col" className="px-5 py-3 font-semibold">Maximum size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-unn-950/[0.07]">
              {documents.map((document) => (
                <tr key={document.name}>
                  <th scope="row" className="px-5 py-4 font-medium">
                    {document.label}
                  </th>
                  <td className="px-5 py-4 text-unn-950/70">{document.formats}</td>
                  <td className="px-5 py-4 text-unn-950/70">
                    {document.maxMB} MB{document.multiple ? " each" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">Storage rules</h2>
        <ul className="mt-3 space-y-2 text-sm text-unn-950/70">
          {rules.map((rule) => (
            <li key={rule} className="flex gap-2">
              <Icon name="check" className="mt-0.5 size-4 shrink-0 text-unn-600" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-unn-950/55">
          Draft files are stored under <span className="font-mono text-xs">applications/drafts/</span> until an
          application record is saved.
        </p>
      </Card>
    </div>
  );
}
