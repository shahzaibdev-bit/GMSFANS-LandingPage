declare module "flubber" {
  interface Options {
    maxSegmentLength?: number;
    string?: boolean;
    single?: boolean;
  }
  export function interpolate(from: string, to: string, options?: Options): (t: number) => string;
}
