import { Link } from "react-router-dom";
import { IMG } from "../lib";

export default function Empty() {
  return (
    <section className="it-empty">
      <div className="it-container it-empty__inner">
        <img src={IMG.brandCluster} alt="" />
        <h1 className="it-h2">Кухня уже разогревается</h1>
        <p>Меню обновляется. Загляните чуть позже или посмотрите все разделы.</p>
        <Link className="it-btn it-btn--red" to="/categories">
          Перейти в меню
        </Link>
      </div>
    </section>
  );
}
