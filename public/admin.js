(function () {
  function emptyMessage(root) {
    const title = root.querySelector("h4")?.textContent.trim().toLowerCase() || "items";
    const empty = document.createElement("div");
    empty.className = "empty-repeatable";
    empty.textContent = `No ${title} yet. Use Add when you want one.`;
    return empty;
  }

  function updateEmptyState(root) {
    const list = root.querySelector(".repeat-list");
    if (!list) return;
    const rows = list.querySelectorAll(".repeat-row");
    const empty = list.querySelector(".empty-repeatable");
    if (rows.length && empty) empty.remove();
    if (!rows.length && !empty) list.appendChild(emptyMessage(root));
  }

  function bindRepeatable(root) {
    const list = root.querySelector(".repeat-list");
    const template = root.querySelector("template");
    const add = root.querySelector(".add-row");
    if (!list || !template || !add) return;
    add.addEventListener("click", function () {
      const fragment = template.content.cloneNode(true);
      list.appendChild(fragment);
      bindImagePickers(list);
      bindColorInputs(list);
      updateEmptyState(root);
    });
    updateEmptyState(root);
  }

  function bindRemovers() {
    document.addEventListener("click", function (event) {
      const button = event.target.closest(".remove-row");
      if (!button) return;
      const row = button.closest(".repeat-row");
      const list = button.closest(".repeat-list");
      const root = button.closest("[data-repeatable]");
      if (!row || !list) return;
      row.remove();
      if (root) updateEmptyState(root);
    });
  }

  function bindImagePickers(scope) {
    (scope || document).querySelectorAll(".image-picker").forEach(picker => {
      const input = picker.querySelector(".image-path");
      const select = picker.querySelector(".image-select");
      if (!input || !select || select.dataset.bound) return;
      select.dataset.bound = "true";
      select.addEventListener("change", function () {
        input.value = select.value;
        let preview = picker.querySelector("img, .image-empty");
        if (select.value) {
          const img = document.createElement("img");
          img.src = select.value;
          img.alt = "";
          preview.replaceWith(img);
        } else {
          const empty = document.createElement("div");
          empty.className = "image-empty";
          empty.textContent = "No image";
          preview.replaceWith(empty);
        }
      });
    });
  }

  function bindColorInputs(scope) {
    (scope || document).querySelectorAll('input[type="color"]').forEach(input => {
      if (input.dataset.bound) return;
      input.dataset.bound = "true";
      input.addEventListener("input", function () {
        const code = input.closest(".color-row")?.querySelector("code");
        if (code) code.textContent = input.value;
      });
    });
  }

  function confirmDirtyForms() {
    let dirty = false;
    document.querySelectorAll("form").forEach(form => {
      form.addEventListener("input", function () {
        dirty = true;
      });
      form.addEventListener("submit", function () {
        dirty = false;
      });
    });
    window.addEventListener("beforeunload", function (event) {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  document.querySelectorAll("[data-repeatable]").forEach(bindRepeatable);
  bindRemovers();
  bindImagePickers(document);
  bindColorInputs(document);
  confirmDirtyForms();
})();
