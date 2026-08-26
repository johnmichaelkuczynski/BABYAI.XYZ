import zhiLogoPath from "@assets/zhi_logoc_1787763114587.png";

export function CompanyLinks({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center ${compact ? "justify-center gap-3" : "gap-3"}`}
    >
      <a
        href="https://zhisystems.ai/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 rounded-md border border-border bg-white p-0.5 shadow-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Visit ZHI Systems"
        title="Visit ZHI Systems"
        data-testid="link-zhi-systems"
      >
        <img
          src={zhiLogoPath}
          alt="ZHI Systems"
          className="h-7 w-7 rounded-[3px]"
          data-testid="img-zhi-logo"
        />
      </a>
      <a
        href="mailto:johnmichaelkuczynski@gmail.com"
        className="whitespace-nowrap text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        data-testid="link-contact-us"
      >
        Contact Us
      </a>
    </div>
  );
}