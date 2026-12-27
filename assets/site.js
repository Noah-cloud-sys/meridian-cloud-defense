// Shared site chrome behaviors: mobile nav, footer year, Lucide icons, and Formspree consultation modal.
(function () {
  // Optional: paste your live Calendly or Microsoft Bookings 20-min URL here to show an instant booking button after form submission.
  const BOOKING_URL = '';

  const MODAL_HTML = `
  <div
    id="consultation-modal"
    class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-[#0b1526]/75 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
  >
    <div class="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto text-slate-900">
      <button
        type="button"
        onclick="closeModal()"
        aria-label="Close modal"
        class="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>

      <div id="modal-form-container">
        <div class="mb-6">
          <span class="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Executive Readiness Review
          </span>
          <h3 id="modal-title" class="text-2xl font-bold text-slate-900">
            Request Your Consultation
          </h3>
          <p class="text-xs text-slate-500 mt-1">
            No sales pressure. We’ll review your Microsoft 365 or Google Workspace posture and cyber-insurance requirements.
          </p>
        </div>

        <form id="consultation-form" action="https://formspree.io/f/mnpvlnjw" method="POST" class="space-y-4">
          <input type="hidden" name="_subject" value="New Meridian Cloud Defense Consultation Request" />
          <input type="hidden" id="lead-readiness-score" name="readiness_score" value="" />
          <input type="hidden" id="lead-priority-gaps" name="priority_gaps" value="" />
          <input type="text" name="_gotcha" class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <div id="readiness-context-banner" class="hidden items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#0f4c81] font-medium">
            <i data-lucide="clipboard-check" class="w-4 h-4 text-[#0f4c81] shrink-0"></i>
            <span id="readiness-context-text"></span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="lead-name" class="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                id="lead-name"
                name="name"
                type="text"
                required
                placeholder="Jordan Taylor"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
              />
            </div>
            <div>
              <label for="lead-company" class="block text-xs font-semibold text-slate-700 mb-1.5">Company Name *</label>
              <input
                id="lead-company"
                name="company"
                type="text"
                required
                placeholder="Acme Logistics LLC"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="lead-email" class="block text-xs font-semibold text-slate-700 mb-1.5">Work Email *</label>
              <input
                id="lead-email"
                name="email"
                type="email"
                required
                placeholder="jordan@company.com"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
              />
            </div>
            <div>
              <label for="lead-seats" class="block text-xs font-semibold text-slate-700 mb-1.5">Licensed User Seats *</label>
              <input
                id="lead-seats"
                name="seats"
                type="number"
                min="1"
                max="500"
                required
                value="23"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700 focus:bg-white"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div class="sm:col-span-4">
              <label for="lead-platform" class="block text-xs font-semibold text-slate-700 mb-1.5">Cloud Platform</label>
              <select
                id="lead-platform"
                name="platform"
                class="w-full h-[42px] px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-700 focus:bg-white"
              >
                <option value="Microsoft 365" selected>Microsoft 365</option>
                <option value="Google Workspace">Google Workspace</option>
                <option value="Both (Hybrid)">Both (Hybrid)</option>
              </select>
            </div>
            <div class="sm:col-span-8">
              <label for="lead-tier" class="block text-xs font-semibold text-slate-700 mb-1.5">Target Subscription Tier</label>
              <select
                id="lead-tier"
                name="tier"
                class="w-full h-[42px] px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-700 focus:bg-white"
              >
                <optgroup label="Microsoft 365">
                  <option value="Core Shield (10–15 Users)">Core Shield — $1,500/mo (10–15u)</option>
                  <option value="Growth Shield (16–30 Users)" selected>Growth Shield — $2,400/mo (16–30u)</option>
                  <option value="Executive Shield (31–50 Users)">Executive Shield — $3,900/mo (31–50u)</option>
                </optgroup>
                <optgroup label="Google Workspace">
                  <option value="Workspace Core (10–15 Users)">Workspace Core — $1,500/mo (10–15u)</option>
                  <option value="Workspace Growth (16–30 Users)">Workspace Growth — $2,400/mo (16–30u)</option>
                  <option value="Workspace Executive (31–50 Users)">Workspace Executive — $3,900/mo (31–50u)</option>
                </optgroup>
                <option value="Hybrid / 51+ / Compliance Overlay (Custom Quote)">Hybrid / 51+ / Compliance (Custom)</option>
                <option value="Not sure yet">Not sure yet — help me assess</option>
              </select>
            </div>
          </div>

          <div>
            <label for="lead-notes" class="block text-xs font-semibold text-slate-700 mb-1.5">Notes / Insurance Renewal Date (Optional)</label>
            <textarea
              id="lead-notes"
              name="notes"
              rows="3"
              placeholder="e.g., Cyber-insurance renewal coming up next quarter, currently working with a local MSP..."
              class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700 focus:bg-white resize-none"
            ></textarea>
          </div>

          <p
            id="form-error"
            role="alert"
            class="hidden text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
          ></p>

          <button
            id="submit-btn"
            type="submit"
            class="w-full py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Submit Readiness Review Request
          </button>
        </form>
      </div>

      <div id="modal-success-container" class="hidden text-center py-6">
        <div class="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="check-circle-2" class="w-8 h-8 text-emerald-700"></i>
        </div>
        <h3 class="text-2xl font-bold text-slate-900 mb-2">Request Received</h3>
        <p id="confirmation-summary" class="text-sm text-slate-600 leading-relaxed mb-5">
          Thank you. A principal advisor from Meridian Cloud Defense will reach out within one business day to schedule your readiness review.
        </p>
        <div id="instant-booking-slot" class="mb-5"></div>
        <button
          type="button"
          onclick="closeModal()"
          class="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-sm border border-slate-300 transition-colors cursor-pointer"
        >
          Return to Page
        </button>
      </div>
    </div>
  </div>`;

  function initSite() {
    // Inject shared consultation modal once
    if (!document.getElementById('consultation-modal')) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = MODAL_HTML;
      document.body.appendChild(wrapper.firstElementChild);
    }

    // Dynamic footer year
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
      });
    }

    // Wire modal controls
    const modal = document.getElementById('consultation-modal');
    const formContainer = document.getElementById('modal-form-container');
    const successContainer = document.getElementById('modal-success-container');
    const form = document.getElementById('consultation-form');
    const leadSeatsInput = document.getElementById('lead-seats');
    const leadPlatformSelect = document.getElementById('lead-platform');
    const leadTierSelect = document.getElementById('lead-tier');
    const leadScoreInput = document.getElementById('lead-readiness-score');
    const leadGapsInput = document.getElementById('lead-priority-gaps');
    const contextBanner = document.getElementById('readiness-context-banner');
    const contextText = document.getElementById('readiness-context-text');
    const confirmationSummary = document.getElementById('confirmation-summary');
    const bookingSlot = document.getElementById('instant-booking-slot');
    if (bookingSlot) {
      if (BOOKING_URL) {
        bookingSlot.innerHTML = `<a href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm transition-colors"><span>Pick a 20-Min Time Slot &rarr;</span></a>`;
      } else {
        bookingSlot.innerHTML = `<p class="text-xs text-slate-500">Want to lock a time right away? Email <a href="mailto:ntouchst@meridianclouddefense.com" class="font-semibold text-emerald-700 hover:underline">ntouchst@meridianclouddefense.com</a> directly.</p>`;
      }
    }
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('submit-btn');
    const defaultSubmitLabel = submitBtn ? submitBtn.textContent.trim() : 'Submit Readiness Review Request';

    window.openModal = function (preselectedTier, preselectedSeats, preselectedPlatform, assessmentContext) {
      formContainer.classList.remove('hidden');
      successContainer.classList.add('hidden');
      formError.classList.add('hidden');
      formError.textContent = '';
      submitBtn.disabled = false;
      submitBtn.textContent = defaultSubmitLabel;

      if (preselectedPlatform) leadPlatformSelect.value = preselectedPlatform;
      if (preselectedTier) leadTierSelect.value = preselectedTier;
      if (preselectedSeats) leadSeatsInput.value = preselectedSeats;

      if (assessmentContext && typeof assessmentContext.score === 'number') {
        const gapsArr = Array.isArray(assessmentContext.gaps) ? assessmentContext.gaps : [];
        leadScoreInput.value = `${assessmentContext.score}%`;
        leadGapsInput.value = gapsArr.length > 0 ? gapsArr.join(' | ') : 'Core baseline controls met';
        contextText.textContent = `Readiness check attached: ${assessmentContext.score}% aligned (${gapsArr.length} priority ${gapsArr.length === 1 ? 'gap' : 'gaps'}).`;
        contextBanner.classList.remove('hidden');
        contextBanner.classList.add('flex');
      } else {
        leadScoreInput.value = '';
        leadGapsInput.value = '';
        contextBanner.classList.add('hidden');
        contextBanner.classList.remove('flex');
      }

      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.classList.add('overflow-hidden');
    };

    window.closeModal = function () {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) window.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) window.closeModal();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formError.classList.add('hidden');
      formError.textContent = '';

      const name = document.getElementById('lead-name').value.trim();
      const company = document.getElementById('lead-company').value.trim();
      const platform = leadPlatformSelect.value;
      const tier = leadTierSelect.value;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Request...';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          confirmationSummary.textContent = `Thank you, ${name}. We've received your ${platform} readiness review request for ${company} (${tier}). A principal advisor will reach out within one business day.`;
          formContainer.classList.add('hidden');
          successContainer.classList.remove('hidden');
          form.reset();
        } else {
          let message = 'Something went wrong submitting your request. Please try again in a moment.';
          try {
            const data = await response.json();
            if (Array.isArray(data.errors) && data.errors.length > 0) {
              message = data.errors.map((err) => err.message).join(' ');
            }
          } catch (_) {}
          formError.textContent = message;
          formError.classList.remove('hidden');
        }
      } catch (_) {
        formError.textContent = 'Network error — please check your connection and try again.';
        formError.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultSubmitLabel;
      }
    });

    // Render all Lucide icons (including injected modal icons)
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
  } else {
    initSite();
  }
})();
