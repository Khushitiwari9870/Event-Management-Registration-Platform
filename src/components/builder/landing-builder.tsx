"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ExternalLink,
  Paintbrush,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import {
  addSectionAction,
  deleteSectionAction,
  moveSectionAction,
  saveLandingConfigAction,
  toggleSectionVisibilityAction,
  updateSectionAction,
} from "@/actions/landing";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FormAlert, FormField } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageUpload } from "@/components/ui/image-upload";
import type { ActionState } from "@/lib/action-state";
import { FONT_OPTIONS, TEMPLATE_OPTIONS, SECTION_META, SECTION_TYPES, type SectionType } from "@/lib/landing";
import { cn } from "@/lib/utils";

export type BuilderSection = {
  id: string;
  type: string;
  title: string;
  content: Record<string, unknown>;
  isVisible: boolean;
};

export type BuilderConfig = {
  template: string;
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  heroTitle: string | null;
  heroSubtitle: string | null;
  highlights: string[];
  promoVideoUrl: string | null;
};

export function LandingBuilder({
  eventId,
  previewUrl,
  config,
  sections,
}: {
  eventId: string;
  previewUrl: string;
  config: BuilderConfig;
  sections: BuilderSection[];
}) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BuilderSection | null>(null);
  const [deleting, setDeleting] = useState<BuilderSection | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function runAction(action: () => Promise<ActionState>) {
    startTransition(async () => {
      const result = await action();
      setMessage(result.error ?? result.success ?? "");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Design the public page, then open the live preview to see exactly what participants will see.
        </p>
        <a href={previewUrl} target="_blank" rel="noreferrer">
          <Button variant="secondary" size="sm">
            <ExternalLink className="h-4 w-4" />
            Preview full page
          </Button>
        </a>
      </div>

      {message && (
        <FormAlert type={message.toLowerCase().includes("not") || message.toLowerCase().includes("check") ? "error" : "success"}>
          {message}
        </FormAlert>
      )}

      <AppearanceForm eventId={eventId} config={config} />

      <Card className={cn(pending && "pointer-events-none opacity-70")}>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Page sections</CardTitle>
            <CardDescription>
              Sections render top to bottom on the public page in this order. Hidden sections stay saved but do not appear.
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => setAdding(true)}>
            <PlusCircle className="h-4 w-4" />
            Add section
          </Button>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {sections.length === 0 && (
            <p className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
              No sections yet. Add About, Schedule, Speakers, FAQs and more to build a complete page.
            </p>
          )}
          {sections.map((section, index) => {
            const meta = SECTION_META[section.type as SectionType];
            return (
              <div
                key={section.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex flex-col gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      aria-label="Move section up"
                      disabled={index === 0 || pending}
                      onClick={() => runAction(() => moveSectionAction(section.id, "up"))}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      aria-label="Move section down"
                      disabled={index === sections.length - 1 || pending}
                      onClick={() => runAction(() => moveSectionAction(section.id, "down"))}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{section.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{meta?.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant={section.isVisible ? "success" : "secondary"}>
                    {section.isVisible ? "Visible" : "Hidden"}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle visibility"
                    disabled={pending}
                    onClick={() => runAction(() => toggleSectionVisibilityAction(section.id))}
                  >
                    {section.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit section"
                    disabled={pending}
                    onClick={() => setEditing(section)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete section"
                    className="text-danger hover:bg-danger-soft"
                    disabled={pending}
                    onClick={() => setDeleting(section)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <AddSectionDialog eventId={eventId} open={adding} existingTypes={sections.map((s) => s.type)} onClose={() => setAdding(false)} />
      <SectionEditorDialog key={editing?.id} eventId={eventId} section={editing} onClose={() => setEditing(null)} />

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        {deleting && (
          <>
            <DialogTitle>Remove {deleting.title}?</DialogTitle>
            <DialogDescription>This deletes the section and its content from the landing page.</DialogDescription>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setDeleting(null)}>
                Keep section
              </Button>
              <Button
                variant="danger"
                loading={pending}
                onClick={() => {
                  const section = deleting;
                  runAction(async () => {
                    const result = await deleteSectionAction(section.id);
                    setDeleting(null);
                    return result;
                  });
                }}
              >
                <Trash2 className="h-4 w-4" />
                Remove section
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}

function AppearanceForm({ eventId, config }: { eventId: string; config: BuilderConfig }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveLandingConfigAction, {});
  const [highlights, setHighlights] = useState<string[]>(config.highlights.length > 0 ? config.highlights : [""]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Paintbrush className="h-4 w-4 text-primary" />
          Appearance
        </CardTitle>
        <CardDescription>Template, colors, fonts and the hero area of your landing page.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          <input type="hidden" name="eventId" value={eventId} />
          {state.error && <FormAlert type="error">{state.error}</FormAlert>}
          {state.success && <FormAlert type="success">{state.success}</FormAlert>}

          <FormField label="Template">
            <div className="grid gap-3 sm:grid-cols-2">
              {TEMPLATE_OPTIONS.map((template) => (
                <label
                  key={template.value}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-soft/50"
                >
                  <input
                    type="radio"
                    name="template"
                    value={template.value}
                    defaultChecked={config.template === template.value}
                    className="mt-1 h-4 w-4 accent-[#4f46e5]"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{template.label}</span>
                    <span className="block text-xs text-muted-foreground">{template.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </FormField>

          <div className="grid gap-5 sm:grid-cols-3">
            <FormField label="Primary color" htmlFor="primaryColor">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="primaryColor"
                  name="primaryColor"
                  defaultValue={config.primaryColor}
                  className="h-10 w-14 rounded-lg border border-input"
                />
                <span className="text-sm text-muted-foreground">{config.primaryColor}</span>
              </div>
            </FormField>
            <FormField label="Accent color" htmlFor="accentColor">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="accentColor"
                  name="accentColor"
                  defaultValue={config.accentColor}
                  className="h-10 w-14 rounded-lg border border-input"
                />
                <span className="text-sm text-muted-foreground">{config.accentColor}</span>
              </div>
            </FormField>
            <FormField label="Font style" htmlFor="fontFamily">
              <Select id="fontFamily" name="fontFamily" defaultValue={config.fontFamily}>
                {FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Hero title" htmlFor="heroTitle" hint="Optional. Defaults to the event name.">
              <Input id="heroTitle" name="heroTitle" defaultValue={config.heroTitle ?? ""} placeholder="Two days of code, coffee and creations" />
            </FormField>
            <FormField label="Hero subtitle" htmlFor="heroSubtitle" hint="Optional. One catchy line.">
              <Input id="heroSubtitle" name="heroSubtitle" defaultValue={config.heroSubtitle ?? ""} placeholder="Join 500 builders at the biggest campus hackathon" />
            </FormField>
          </div>

          <FormField label="Highlights" hint="Short selling points shown as chips under the hero title.">
            <div className="space-y-2">
              {highlights.map((highlight, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    name="highlights"
                    value={highlight}
                    onChange={(event) => {
                      const next = [...highlights];
                      next[index] = event.target.value;
                      setHighlights(next);
                    }}
                    placeholder={index === 0 ? "e.g. 20+ expert sessions" : "Another highlight"}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove highlight"
                    onClick={() => setHighlights(highlights.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </div>
              ))}
              {highlights.length < 8 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setHighlights([...highlights, ""])}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Add highlight
                </Button>
              )}
            </div>
          </FormField>

          <FormField
            label="Promotional video link (optional)"
            htmlFor="promoVideoUrl"
            hint="A YouTube share or embed URL shown on the landing page."
          >
            <Input id="promoVideoUrl" name="promoVideoUrl" defaultValue={config.promoVideoUrl ?? ""} placeholder="https://www.youtube.com/watch?v=..." />
          </FormField>

          <div className="flex justify-end">
            <SubmitButton>Save appearance</SubmitButton>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AddSectionDialog({
  eventId,
  open,
  existingTypes,
  onClose,
}: {
  eventId: string;
  open: boolean;
  existingTypes: string[];
  onClose: () => void;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(addSectionAction, {});

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Add a section</DialogTitle>
      <DialogDescription>Pick the kind of content you want to add to the page.</DialogDescription>
      {state.error && <div className="mt-4"><FormAlert type="error">{state.error}</FormAlert></div>}
      {state.success && <div className="mt-4"><FormAlert type="success">{state.success}</FormAlert></div>}
      <form action={formAction} className="mt-5">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {SECTION_TYPES.map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3.5 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary-soft/50"
            >
              <input type="radio" name="type" value={type} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  {SECTION_META[type].label}
                  {existingTypes.includes(type) && <Badge variant="secondary">added</Badge>}
                </span>
                <span className="block text-xs text-muted-foreground">{SECTION_META[type].description}</span>
              </span>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <SubmitButton>
            <PlusCircle className="h-4 w-4" />
            Add section
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

function SectionEditorDialog({
  eventId,
  section,
  onClose,
}: {
  eventId: string;
  section: BuilderSection | null;
  onClose: () => void;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateSectionAction, {});
  const [content, setContent] = useState<Record<string, unknown>>(section?.content ?? {});

  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  if (!section) return null;

  const update = (key: string, value: unknown) => setContent((prev) => ({ ...prev, [key]: value }));
  const items = (content.items as Array<Record<string, string>> | undefined) ?? [];
  const images = (content.images as Array<Record<string, string>> | undefined) ?? [];

  function setItem(index: number, key: string, value: string) {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    update("items", next);
  }
  function setImage(index: number, key: string, value: string) {
    const next = [...images];
    next[index] = { ...next[index], [key]: value };
    update("images", next);
  }

  return (
    <Dialog open={Boolean(section)} onClose={onClose} className="max-w-2xl">
      <DialogTitle>Edit {section.title}</DialogTitle>
      <DialogDescription>
        {SECTION_META[section.type as SectionType]?.description}. Changes appear on the public page after saving.
      </DialogDescription>
      <form action={formAction} className="mt-5 space-y-4">
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="sectionId" value={section.id} />
        <input type="hidden" name="content" value={JSON.stringify(content)} />
        {state.error && <FormAlert type="error">{state.error}</FormAlert>}

        <FormField label="Section title" htmlFor="section-title" required>
          <Input id="section-title" name="title" defaultValue={section.title} required />
        </FormField>

        {section.type === "ABOUT" && (
          <FormField label="Paragraph" htmlFor="about-text" required>
            <Textarea
              id="about-text"
              rows={6}
              value={String(content.text ?? "")}
              onChange={(event) => update("text", event.target.value)}
              placeholder="Introduce the event, its history and what makes it special."
            />
          </FormField>
        )}

        {section.type === "CUSTOM" && (
          <>
            <FormField label="Text" htmlFor="custom-text" required>
              <Textarea
                id="custom-text"
                rows={5}
                value={String(content.text ?? "")}
                onChange={(event) => update("text", event.target.value)}
              />
            </FormField>
            <ImageUpload
              label="Image (optional)"
              value={String(content.imageUrl ?? "")}
              onChange={(url) => update("imageUrl", url)}
              aspect="wide"
              folder="events"
            />
          </>
        )}

        {(section.type === "SCHEDULE" || section.type === "FAQS" || section.type === "SPEAKERS" || section.type === "SPONSORS") && (
          <div className="space-y-3">
            {items.length === 0 && (
              <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                No entries yet. Add your first one below.
              </p>
            )}
            {items.map((item, index) => (
              <div key={index} className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3.5">
                {section.type === "SCHEDULE" && (
                  <div className="grid gap-2.5 sm:grid-cols-[130px_1fr]">
                    <Input
                      value={item.time ?? ""}
                      onChange={(event) => setItem(index, "time", event.target.value)}
                      placeholder="09:00 AM"
                    />
                    <Input
                      value={item.title ?? ""}
                      onChange={(event) => setItem(index, "title", event.target.value)}
                      placeholder="Opening keynote"
                    />
                  </div>
                )}
                {section.type === "SCHEDULE" && (
                  <Input
                    value={item.description ?? ""}
                    onChange={(event) => setItem(index, "description", event.target.value)}
                    placeholder="Optional one-line description"
                  />
                )}
                {section.type === "FAQS" && (
                  <>
                    <Input
                      value={item.question ?? ""}
                      onChange={(event) => setItem(index, "question", event.target.value)}
                      placeholder="Question, e.g. Is entry really free?"
                    />
                    <Textarea
                      rows={2}
                      value={item.answer ?? ""}
                      onChange={(event) => setItem(index, "answer", event.target.value)}
                      placeholder="Answer"
                    />
                  </>
                )}
                {section.type === "SPEAKERS" && (
                  <>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        value={item.name ?? ""}
                        onChange={(event) => setItem(index, "name", event.target.value)}
                        placeholder="Speaker name"
                      />
                      <Input
                        value={item.role ?? ""}
                        onChange={(event) => setItem(index, "role", event.target.value)}
                        placeholder="Role, e.g. ML Engineer at Google"
                      />
                    </div>
                    <ImageUpload
                      value={item.imageUrl ?? ""}
                      onChange={(url) => setItem(index, "imageUrl", url)}
                      aspect="square"
                      compact
                      folder="events"
                      label="Photo"
                    />
                  </>
                )}
                {section.type === "SPONSORS" && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Input
                      value={item.name ?? ""}
                      onChange={(event) => setItem(index, "name", event.target.value)}
                      placeholder="Sponsor name"
                    />
                    <Select
                      value={item.tier ?? "Partner"}
                      onChange={(event) => setItem(index, "tier", event.target.value)}
                    >
                      <option value="Platinum">Platinum</option>
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                      <option value="Partner">Partner</option>
                    </Select>
                    <div className="sm:col-span-2">
                      <ImageUpload
                        value={item.logoUrl ?? ""}
                        onChange={(url) => setItem(index, "logoUrl", url)}
                        aspect="square"
                        compact
                        folder="events"
                        label="Logo"
                      />
                    </div>
                  </div>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                  onClick={() => update("items", items.filter((_, i) => i !== index))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove entry
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const empty =
                  section.type === "SCHEDULE"
                    ? { time: "", title: "", description: "" }
                    : section.type === "FAQS"
                      ? { question: "", answer: "" }
                      : section.type === "SPEAKERS"
                        ? { name: "", role: "", imageUrl: "" }
                        : { name: "", tier: "Partner", logoUrl: "" };
                update("items", [...items, empty]);
              }}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add entry
            </Button>
          </div>
        )}

        {section.type === "VENUE" && (
          <div className="space-y-3">
            <FormField label="Venue name" htmlFor="venue-name" required>
              <Input
                id="venue-name"
                value={String(content.name ?? "")}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Main Auditorium"
              />
            </FormField>
            <FormField label="Address" htmlFor="venue-address">
              <Input
                id="venue-address"
                value={String(content.address ?? "")}
                onChange={(event) => update("address", event.target.value)}
                placeholder="Full address participants can follow"
              />
            </FormField>
            <FormField label="Map link" htmlFor="venue-map">
              <Input
                id="venue-map"
                value={String(content.mapUrl ?? "")}
                onChange={(event) => update("mapUrl", event.target.value)}
                placeholder="https://maps.google.com/..."
              />
            </FormField>
            <FormField label="Extra notes" htmlFor="venue-notes">
              <Textarea
                id="venue-notes"
                rows={2}
                value={String(content.description ?? "")}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Parking, nearest metro, accessibility notes"
              />
            </FormField>
          </div>
        )}

        {section.type === "CONTACT" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Contact person" htmlFor="contact-person">
              <Input
                id="contact-person"
                value={String(content.personName ?? "")}
                onChange={(event) => update("personName", event.target.value)}
              />
            </FormField>
            <FormField label="Email" htmlFor="contact-email">
              <Input
                id="contact-email"
                value={String(content.email ?? "")}
                onChange={(event) => update("email", event.target.value)}
              />
            </FormField>
            <FormField label="Phone" htmlFor="contact-phone">
              <Input
                id="contact-phone"
                value={String(content.phone ?? "")}
                onChange={(event) => update("phone", event.target.value)}
              />
            </FormField>
            <FormField label="Website" htmlFor="contact-website">
              <Input
                id="contact-website"
                value={String(content.website ?? "")}
                onChange={(event) => update("website", event.target.value)}
              />
            </FormField>
          </div>
        )}

        {section.type === "GALLERY" && (
          <div className="space-y-3">
            {images.map((image, index) => (
              <div key={index} className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3.5">
                <ImageUpload
                  value={image.url ?? ""}
                  onChange={(url) => setImage(index, "url", url)}
                  aspect="wide"
                  folder="events"
                  label="Image"
                />
                <Input
                  value={image.caption ?? ""}
                  onChange={(event) => setImage(index, "caption", event.target.value)}
                  placeholder="Optional caption"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                  onClick={() => update("images", images.filter((_, i) => i !== index))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove image
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => update("images", [...images, { url: "", caption: "" }])}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add image
            </Button>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <SubmitButton>Save section</SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
