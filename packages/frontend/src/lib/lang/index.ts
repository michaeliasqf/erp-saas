import { es } from "./es";

export function useT() {
  return (path: string) => {
    const keys = path.split(".");
    let result: any = es;
    for (const key of keys) {
      result = result?.[key];
    }
    return result ?? path;
  };
}

export function t(path: string): string {
  const keys = path.split(".");
  let result: any = es;
  for (const key of keys) {
    result = result?.[key];
  }
  return result ?? path;
}

export const lang = es;
