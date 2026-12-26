import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <section className="page-hero page-hero--light">
      <div className="container">
        <p className="kicker">404</p>
        <h1 className="page-hero__title page-hero__title--lg">This page could not be found.</h1>
        <p className="page-hero__intro">The page may have moved, or the address may be incomplete.</p>
        <div className="btn-row" style={{ marginTop: 32 }}>
          <Button href="/" variant="primary">
            Back to the homepage
          </Button>
        </div>
      </div>
    </section>
  );
}
