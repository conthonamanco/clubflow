import { useEffect, useState } from "react";
import { useCampaign } from "./state/CampaignProvider.jsx";
import AppShell from "./components/AppShell.jsx";
import ConfirmationDialog from "./components/ConfirmationDialog.jsx";
import CampaignPage from "./pages/CampaignPage.jsx";
import ReviewPage from "./pages/ReviewPage.jsx";
import SchedulingPage from "./pages/SchedulingPage.jsx";

export default function App({ initialRoute = "/" }) {
  const { guard, state, resetToken } = useCampaign();
  const [route, setRoute] = useState(() =>
    typeof window === "undefined"
      ? initialRoute
      : window.location.hash.slice(1) || "/",
  );
  const [pendingHref, setPendingHref] = useState(null);
  useEffect(() => {
    const changed = () => {
      const next = window.location.hash || "#/";
      if (guard.current && next !== `#${route}`) {
        window.history.replaceState(null, "", `#${route}`);
        setPendingHref(next);
      } else {
        setRoute(next.slice(1));
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, [route, guard]);
  useEffect(() => {
    document.title = `${route === "/review" ? "Duyệt hồ sơ" : route === "/scheduling" ? "Lịch phỏng vấn" : "Thiết lập đợt tuyển"} · ClubFlow`;
    document.getElementById("page-title")?.focus({ preventScroll: true });
  }, [route]);
  function onAnchor(event) {
    const link = event.target.closest('a[href^="#/"]');
    if (
      !link ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !guard.current ||
      link.getAttribute("href") === `#${route}`
    )
      return;
    event.preventDefault();
    setPendingHref(link.getAttribute("href"));
  }
  function finishNavigation(save) {
    if (save && guard.current && !guard.current.save()) {
      setPendingHref(null);
      return;
    }
    if (!save) guard.current?.discard();
    guard.current = null;
    const target = pendingHref;
    setPendingHref(null);
    window.location.hash = target;
  }
  return (
    <>
      <AppShell route={route} onAnchor={onAnchor}>
        <div key={`${route}-${state.scenarioId}-${resetToken}`}>
          {route === "/" ? (
            <CampaignPage />
          ) : route === "/review" ? (
            <ReviewPage />
          ) : route === "/scheduling" ? (
            <SchedulingPage />
          ) : (
            <>
              <h1>Không tìm thấy màn hình</h1>
              <a href="#/" className="button">
                Về đợt tuyển
              </a>
            </>
          )}
        </div>
      </AppShell>
      {pendingHref && (
        <ConfirmationDialog
          title="Bạn có thay đổi chưa lưu"
          onClose={() => setPendingHref(null)}
          actions={
            <>
              <button
                type="button"
                className="button"
                onClick={() => setPendingHref(null)}
              >
                Ở lại
              </button>
              <button
                type="button"
                className="button"
                onClick={() => finishNavigation(false)}
              >
                Bỏ thay đổi
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => finishNavigation(true)}
              >
                Lưu & tiếp tục
              </button>
            </>
          }
        >
          <p>
            Lưu phần đang sửa trước khi chuyển màn hình, hoặc bỏ thay đổi để trở
            về bản đã lưu.
          </p>
        </ConfirmationDialog>
      )}
    </>
  );
}
