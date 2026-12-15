import Link from "next/link";
import Image from "next/image";
export function Logo() {
  return (
    <Link className="logo" href="/">
      <Image src="/gms.svg" width={52} height={52} priority alt="" />
      <span>
        <b>GMS</b>
        <small>Fans &amp; Home Appliances</small>
        <span className="sr-only"> home</span>
      </span>
    </Link>
  );
}
