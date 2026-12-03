class TodoCoursesEditor extends HTMLElement {
  setConfig(config) {
    if (!config.entity) {
      throw new Error("Vous devez définir une entité (ex: todo.courses)");
    }
    this.config = {
      title: "Éditeur complet - Courses",
      ...config,
    };
    this._items = [];
    this._expandedUid = null;
    this._loading = false;
  }

  set hass(hass) {
    const oldHass = this._hass;
    this._hass = hass;
    const entityId = this.config.entity;

    if (!oldHass || oldHass.states[entityId] !== hass.states[entityId]) {
      this._fetchItems();
    }
  }

  async _fetchItems() {
    if (!this._hass || this._loading) return;
    this._loading = true;
    try {
      const response = await this._hass.callService(
        "todo",
        "get_items",
        { entity_id: this.config.entity },
        undefined,
        true,
        true
      );
      const data = response?.response?.[this.config.entity]?.items || [];
      this._items = data;
      this._render();
    } catch (err) {
      console.error("Erreur todo.get_items:", err);
    } finally {
      this._loading = false;
    }
  }

  async _addItem(form) {
    const item = form.querySelector('[name="new_item"]').value.trim();
    if (!item) return;

    const dueDate = form.querySelector('[name="new_due_date"]').value;
    const dueDatetime = form.querySelector('[name="new_due_datetime"]').value;
    const description = form.querySelector('[name="new_description"]').value.trim();

    const payload = {
      entity_id: this.config.entity,
      item,
    };
    if (dueDatetime) {
      payload.due_datetime = dueDatetime.replace("T", " ") + (dueDatetime.length === 16 ? ":00" : "");
    } else if (dueDate) {
      payload.due_date = dueDate;
    }
    if (description) {
      payload.description = description;
    }

    await this._hass.callService("todo", "add_item", payload);
    form.reset();
    await this._fetchItems();
  }

  async _updateItem(uid, originalSummary, container) {
    const rename = container.querySelector('[name="rename"]').value.trim();
    const status = container.querySelector('[name="status"]').value;
    const dueDate = container.querySelector('[name="due_date"]').value;
    const dueDatetime = container.querySelector('[name="due_datetime"]').value;
    const description = container.querySelector('[name="description"]').value;

    const payload = {
      entity_id: this.config.entity,
      item: uid || originalSummary,
      status,
      description,
    };

    if (rename && rename !== originalSummary) {
      payload.rename = rename;
    }
    if (dueDatetime) {
      payload.due_datetime = dueDatetime.replace("T", " ") + (dueDatetime.length === 16 ? ":00" : "");
    } else if (dueDate) {
      payload.due_date = dueDate;
    }

    await this._hass.callService("todo", "update_item", payload);
    this._expandedUid = null;
    await this._fetchItems();
  }

  async _toggleStatus(item) {
    const newStatus = item.status === "completed" ? "needs_action" : "completed";
    await this._hass.callService("todo", "update_item", {
      entity_id: this.config.entity,
      item: item.uid || item.summary,
      status: newStatus,
    });
    await this._fetchItems();
  }

  async _removeItem(item) {
    await this._hass.callService("todo", "remove_item", {
      entity_id: this.config.entity,
      item: item.uid || item.summary,
    });
    await this._fetchItems();
  }

  _parseDue(due) {
    if (!due) return { date: "", datetime: "" };
    if (due.includes("T")) {
      return { date: "", datetime: due.slice(0, 16) };
    }
    return { date: due.slice(0, 10), datetime: "" };
  }

  _escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
    }

    const descOptions = [...new Set(this._items.map((i) => i.description).filter(Boolean))]
      .map((d) => `<option value="${this._escapeHtml(d)}"></option>`)
      .join("");

    const itemsHtml = this._items
      .map((item) => {
        const isExpanded = this._expandedUid === (item.uid || item.summary);
        const isCompleted = item.status === "completed";
        const { date, datetime } = this._parseDue(item.due);

        return `
          <div class="todo-row ${isCompleted ? "completed" : ""}">
            <div class="row-header">
              <input type="checkbox" class="toggle-cb" ${isCompleted ? "checked" : ""} data-uid="${this._escapeHtml(item.uid || item.summary)}" />
              <div class="row-main" data-expand="${this._escapeHtml(item.uid || item.summary)}">
                <div class="summary">${this._escapeHtml(item.summary)}</div>
                <div class="meta">
                  ${item.due ? `<span class="badge due">📅 ${this._escapeHtml(item.due)}</span>` : ""}
                  ${item.description ? `<span class="badge desc">${this._escapeHtml(item.description)}</span>` : ""}
                </div>
              </div>
              <button class="icon-btn edit-btn" data-expand="${this._escapeHtml(item.uid || item.summary)}" title="Éditer tous les attributs">✏️</button>
              <button class="icon-btn del-btn" data-del="${this._escapeHtml(item.uid || item.summary)}" title="Supprimer">🗑️</button>
            </div>

            ${
              isExpanded
                ? `
              <div class="edit-panel" data-panel="${this._escapeHtml(item.uid || item.summary)}">
                <div class="field">
                  <label>Nom (rename)</label>
                  <input type="text" name="rename" value="${this._escapeHtml(item.summary)}" />
                </div>
                <div class="field">
                  <label>Description / Rayon / Notes (description)</label>
                  <input type="text" name="description" list="desc-list" value="${this._escapeHtml(item.description || "")}" />
                </div>
                <div class="field-grid">
                  <div class="field">
                    <label>Statut (status)</label>
                    <select name="status">
                      <option value="needs_action" ${item.status === "needs_action" ? "selected" : ""}>needs_action (À faire)</option>
                      <option value="completed" ${item.status === "completed" ? "selected" : ""}>completed (Terminé)</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Date d'échéance (due_date)</label>
                    <input type="date" name="due_date" value="${this._escapeHtml(date)}" />
                  </div>
                  <div class="field">
                    <label>Date & Heure (due_datetime)</label>
                    <input type="datetime-local" name="due_datetime" value="${this._escapeHtml(datetime)}" />
                  </div>
                </div>
                <div class="actions">
                  <button class="save-btn" data-save="${this._escapeHtml(item.uid || item.summary)}">Enregistrer</button>
                  <button class="cancel-btn" data-cancel="1">Annuler</button>
                </div>
              </div>
            `
                : ""
            }
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        ha-card {
          padding: 16px;
        }
        h2 {
          margin: 0 0 12px 0;
          font-size: 1.2rem;
          font-weight: 500;
        }
        .add-form {
          display: grid;
          gap: 8px;
          padding: 12px;
          margin-bottom: 16px;
          border-radius: 8px;
          background: var(--secondary-background-color);
        }
        .more-details summary {
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--secondary-text-color);
        }
        .more-details .field-grid {
          margin-top: 8px;
        }
        .field-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 8px;
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        label {
          font-size: 0.78rem;
          color: var(--secondary-text-color);
        }
        input, select, textarea {
          padding: 6px 8px;
          border-radius: 6px;
          border: 1px solid var(--divider-color);
          background: var(--card-background-color);
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 0.9rem;
        }
        button {
          cursor: pointer;
          border: none;
          border-radius: 6px;
          padding: 7px 12px;
          font-weight: 500;
        }
        .add-btn, .save-btn {
          background: var(--primary-color);
          color: var(--text-primary-color, #fff);
        }
        .cancel-btn {
          background: var(--secondary-background-color);
          color: var(--primary-text-color);
        }
        .todo-row {
          border-bottom: 1px solid var(--divider-color);
          padding: 8px 0;
        }
        .todo-row.completed .summary {
          text-decoration: line-through;
          opacity: 0.6;
        }
        .row-header {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .row-main {
          flex: 1;
          cursor: pointer;
        }
        .summary {
          font-weight: 500;
        }
        .meta {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 3px;
        }
        .badge {
          font-size: 0.75rem;
          padding: 2px 6px;
          border-radius: 4px;
          background: var(--secondary-background-color);
          color: var(--secondary-text-color);
        }
        .icon-btn {
          background: transparent;
          padding: 4px 6px;
          font-size: 1rem;
        }
        .edit-panel {
          margin-top: 8px;
          padding: 12px;
          border-radius: 8px;
          background: var(--secondary-background-color);
          display: grid;
          gap: 8px;
        }
        .actions {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }
      </style>

      <ha-card>
        <h2>${this._escapeHtml(this.config.title)}</h2>

        <form class="add-form" id="addForm">
          <div class="field">
            <label>Nouvel article (item)</label>
            <input type="text" name="new_item" placeholder="Ex: Lait demi-écrémé" required />
          </div>
          <div class="field">
            <label>Description / Rayon (description)</label>
            <input type="text" name="new_description" list="desc-list" placeholder="Ex: Rayon Frais - 2 packs" />
          </div>
          <details class="more-details">
            <summary>Plus de détails</summary>
            <div class="field-grid">
              <div class="field">
                <label>Date (due_date)</label>
                <input type="date" name="new_due_date" />
              </div>
              <div class="field">
                <label>Date & Heure (due_datetime)</label>
                <input type="datetime-local" name="new_due_datetime" />
              </div>
            </div>
          </details>
          <button type="submit" class="add-btn">+ Ajouter avec tous les attributs</button>
        </form>

        <datalist id="desc-list">
          ${descOptions}
        </datalist>

        <div class="items-list">
          ${itemsHtml || "<p>Aucun élément dans la liste.</p>"}
        </div>
      </ha-card>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const root = this.shadowRoot;
    const addForm = root.getElementById("addForm");
    if (addForm) {
      addForm.onsubmit = (e) => {
        e.preventDefault();
        this._addItem(addForm);
      };
    }

    root.querySelectorAll(".toggle-cb").forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.uid;
        const item = this._items.find((i) => (i.uid || i.summary) === id);
        if (item) this._toggleStatus(item);
      };
    });

    root.querySelectorAll("[data-expand]").forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.expand;
        this._expandedUid = this._expandedUid === id ? null : id;
        this._render();
      };
    });

    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.del;
        const item = this._items.find((i) => (i.uid || i.summary) === id);
        if (item) this._removeItem(item);
      };
    });

    root.querySelectorAll("[data-save]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.save;
        const item = this._items.find((i) => (i.uid || i.summary) === id);
        const panel = root.querySelector(`[data-panel="${CSS.escape(id)}"]`);
        if (item && panel) {
          this._updateItem(item.uid, item.summary, panel);
        }
      };
    });

    root.querySelectorAll("[data-cancel]").forEach((btn) => {
      btn.onclick = () => {
        this._expandedUid = null;
        this._render();
      };
    });
  }

  getCardSize() {
    return 5;
  }
}

if (!customElements.get("todo-courses-editor")) {
  customElements.define("todo-courses-editor", TodoCoursesEditor);
}
