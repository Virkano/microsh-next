export type FieldKind =
  | "text"
  | "number"
  | "select"
  | "textarea"
  | "password"
  | "dept"
  | "roles"
  | "posts"
  | "parentMenu"
  | "parentDept";
export interface Field {
  key: string;
  label: string;
  kind?: FieldKind;
  required?: boolean;
  options?: { label: string; value: string | number }[];
  createOnly?: boolean;
}
export interface Module {
  title: string;
  description: string;
  api: string;
  id: string;
  permission: string;
  columns: string[];
  fields: Field[];
  search: string[];
  defaults?: Record<string, unknown>;
  tree?: boolean;
  readonly?: boolean;
  route?: string;
}
export const status = [
  { label: "正常", value: "0" },
  { label: "停用", value: "1" },
];
export const yesNo = [
  { label: "是", value: "Y" },
  { label: "否", value: "N" },
];
export const field = (
  key: string,
  label: string,
  required = false,
  kind: FieldKind = "text",
  options?: Field["options"],
): Field => ({ key, label, required, kind, options });
