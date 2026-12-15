import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

type Customer = {
  name: string;
  logo?: string;
  width?: number;
  height?: number;
};

const customers: Customer[] = [
  { name: "BHEL", logo: "/images/customers/bhel.svg", width: 500, height: 411 },
  { name: "NTPC", logo: "/images/customers/ntpc.svg", width: 1024, height: 550 },
  { name: "MAHAGENCO", logo: "/images/customers/mahagenco.png", width: 385, height: 90 },
  { name: "GSECL", logo: "/images/customers/gsecl.png", width: 1080, height: 1080 },
  { name: "NMDC", logo: "/images/customers/nmdc.jpg", width: 1015, height: 1600 },
  { name: "SAIL", logo: "/images/customers/sail.svg", width: 732, height: 768 },
  { name: "JSW", logo: "/images/customers/jsw.svg", width: 300, height: 142 },
  { name: "Paints Chemicals Triveni" },
];

export default function CustomersSection() {
  return (
    <section
      aria-label="Few Of Our Customers"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal className="flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-accent sm:w-12" />
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#003B5C]">
              Our Clients
            </p>
            <span aria-hidden="true" className="h-px w-10 bg-accent sm:w-12" />
          </Reveal>

          <Reveal delay={80} className="mt-3">
            <h2 className="font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-[#003B5C] sm:text-4xl lg:text-[42px]">
              Few Of Our Customers
            </h2>
          </Reveal>

          <Reveal delay={140} className="mt-4 flex justify-center">
            <span aria-hidden="true" className="block h-1 w-16 rounded-full bg-accent" />
          </Reveal>

          <Reveal delay={200} className="mt-5">
            <p className="mx-auto max-w-2xl text-base leading-[1.7] text-ink sm:text-lg">
              Trusted by leading organizations across multiple industries for reliable pumping solutions.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4 xl:grid-cols-8">
          {customers.map((customer, index) => (
            <Reveal
              key={customer.name}
              delay={index * 50}
              className="h-full"
            >
              <div className="group flex h-[132px] w-full items-center justify-center rounded-2xl border border-line bg-white px-4 py-6 shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_10px_28px_rgba(0,59,92,0.10)] sm:h-[150px] sm:px-5 sm:py-7">
                <div className="relative flex h-[72px] w-full items-center justify-center px-1 sm:h-[80px]">
                  {customer.logo && customer.width && customer.height ? (
                    <Image
                      src={customer.logo}
                      alt={`${customer.name} logo`}
                      width={customer.width}
                      height={customer.height}
                      className="max-h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      sizes="(min-width: 1280px) 12vw, (min-width: 768px) 22vw, 42vw"
                    />
                  ) : (
                    <span className="text-center font-display text-sm font-extrabold uppercase leading-tight tracking-tight text-primary-deep transition-transform duration-300 group-hover:scale-[1.03] sm:text-base">
                      {customer.name}
                    </span>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
