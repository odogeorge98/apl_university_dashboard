import { Link } from "../lib/router";
import { Footer, PageHeader } from "../components/Shell";
import { Card } from "../components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader title="We couldn't find that page." sub="The address may be wrong or the page has moved." />
      <div className="page-pad">
        <Card><p className="small">Head back to the <Link to="/portal" className="link-strong">institution overview</Link>.</p></Card>
        <Footer />
      </div>
    </>
  );
}
