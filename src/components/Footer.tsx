const Footer = () => {
  return (
    <footer className="bg-foreground text-background/50">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 border-t border-background/10 px-5 py-6 text-sm sm:flex-row md:px-8">
        <p>© {new Date().getFullYear()} Benjamin Oehrli</p>
        <p>Bern</p>
      </div>
    </footer>
  );
};

export default Footer;
