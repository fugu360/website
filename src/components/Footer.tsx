const Footer = () => {
  return (
    <footer className="text-muted-foreground">
      <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-2 border-t border-border px-5 pb-24 pt-6 text-sm sm:flex-row sm:pb-6 md:px-10">
        <p>© {new Date().getFullYear()} Benjamin Oehrli</p>
        <p>Bern</p>
      </div>
    </footer>
  );
};

export default Footer;
