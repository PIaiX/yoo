import { Link } from "react-router-dom";
import { IMG, mediaUrl } from "../lib";

/** События: карточки из виджета blogs. */
export default function Journal({ title, items = [] }) {
  const posts = (Array.isArray(items) ? items : []).filter((post) => post?.id);
  if (posts.length === 0) return null;

  return (
    <section className="it-events" id="events">
      <div className="it-container">
        <div className="it-events__head">
          <h2 className="it-h2">{title || "События"}</h2>
          <div className="it-events__nav" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>

        <div className="it-events__grid">
          {posts.slice(0, 3).map((post, index) => {
            const image =
              mediaUrl(post?.media, "blog") || IMG.events[index % IMG.events.length];
            return (
              <Link className="it-event" to={`/blog/${post.alias || post.id}`} key={post.id}>
                <img src={image} alt={post.title || ""} />
                <span className="it-event__overlay" />
                <span className="it-event__body">
                  <b>{post.title}</b>
                  <i>{post.date || "9 февраля"}</i>
                </span>
              </Link>
            );
          })}
        </div>

        <Link className="it-events__all" to="/blogs">
          Все события <span>→</span>
        </Link>
      </div>
    </section>
  );
}
