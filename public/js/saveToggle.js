document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".toggle-save").forEach(button => {
    button.addEventListener("click", async (e) => {
      e.preventDefault();
      const articleId = button.dataset.id;

      try {
        const res = await fetch(`/reader/articles/save/${articleId}`, {
          method: "POST",
          headers: { "X-Requested-With": "XMLHttpRequest" }
        });

        const data = await res.json();

        if (data.success) {
          // ✅ Update button text & styles
          if (data.action === "saved") {
            button.textContent = "Unsave";
            button.classList.remove("bg-blue-500", "hover:bg-blue-600");
            button.classList.add("bg-red-500", "hover:bg-red-600");
            button.dataset.saved = "true";
          } else {
            button.textContent = "Save";
            button.classList.remove("bg-red-500", "hover:bg-red-600");
            button.classList.add("bg-blue-500", "hover:bg-blue-600");
            button.dataset.saved = "false";
          }

          // ✅ Update ONLY sidebar count
          const sidebarCountEl = document.getElementById("sidebar-saved-count");
          if (sidebarCountEl) {
            sidebarCountEl.textContent = data.count;
          }
        }
      } catch (err) {
        console.error("Save toggle failed:", err);
        alert("Something went wrong!");
      }
    });
  });
});
