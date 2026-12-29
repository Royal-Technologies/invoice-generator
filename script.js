(() => {
    'use strict';

    const THEME_KEY = 'rt-invoice-generator-theme';
    const DRAFTS_KEY = 'rt-invoice-generator-drafts';
    const $ = (id) => document.getElementById(id);

    const CURRENCIES = {
        BDT: { symbol: '৳', nameEn: 'Taka', nameBn: 'টাকা', subEn: 'Poisha', subBn: 'পয়সা', southAsian: true },
        USD: { symbol: '$', nameEn: 'Dollars', nameBn: 'ডলার', subEn: 'Cents', subBn: 'সেন্ট', southAsian: false },
        EUR: { symbol: '€', nameEn: 'Euros', nameBn: 'ইউরো', subEn: 'Cents', subBn: 'সেন্ট', southAsian: false },
        GBP: { symbol: '£', nameEn: 'Pounds', nameBn: 'পাউন্ড', subEn: 'Pence', subBn: 'পেন্স', southAsian: false },
        SAR: { symbol: 'SAR ', nameEn: 'Riyals', nameBn: 'রিয়াল', subEn: 'Halala', subBn: 'হালালা', southAsian: false },
        AED: { symbol: 'AED ', nameEn: 'Dirhams', nameBn: 'দিরহাম', subEn: 'Fils', subBn: 'ফিলস', southAsian: false },
        INR: { symbol: '₹', nameEn: 'Rupees', nameBn: 'রুপি', subEn: 'Paise', subBn: 'পয়সা', southAsian: true }
    };

    const LABELS = {
        en: {
            invoice: 'INVOICE',
            quotation: 'QUOTATION',
            receipt: 'MONEY RECEIPT',
            billTo: 'Bill To',
            quoteFor: 'Prepared For',
            receivedFrom: 'Received With Thanks From',
            issueDate: 'Issue Date',
            dueDate: 'Due Date',
            validUntil: 'Valid Until',
            paymentMethod: 'Payment Method',
            desc: 'Description',
            qty: 'Qty',
            rate: 'Unit Price',
            amount: 'Amount',
            subtotal: 'Subtotal',
            discount: 'Discount',
            tax: 'Tax / VAT',
            shipping: 'Shipping / Other',
            grandTotal: 'Grand Total',
            paid: 'Paid Amount',
            balance: 'Balance Due',
            inWords: 'In Words',
            notes: 'Notes / Terms',
            custSig: 'Customer Signature',
            authSig: 'Authorized Signature',
            only: 'Only',
            receiptSum: 'the sum of',
            receiptFor: 'on account of'
        },
        bn: {
            invoice: 'চালান (INVOICE)',
            quotation: 'কোটেশন (QUOTATION)',
            receipt: 'মানি রিসিট (RECEIPT)',
            billTo: 'গ্রাহকের তথ্য',
            quoteFor: 'প্রস্তুতকৃত গ্রাহক',
            receivedFrom: 'যার নিকট থেকে প্রাপ্ত',
            issueDate: 'ইস্যুর তারিখ',
            dueDate: 'পরিশোধের শেষ তারিখ',
            validUntil: 'মেয়াদ উত্তীর্ণ',
            paymentMethod: 'পেমেন্ট মাধ্যম',
            desc: 'বিবরণ',
            qty: 'পরিমাণ',
            rate: 'একক মূল্য',
            amount: 'মোট টাকা',
            subtotal: 'উপমোট',
            discount: 'ডিসকাউন্ট',
            tax: 'ভ্যাট / ট্যাক্স',
            shipping: 'ডেলিভারি / অন্যান্য',
            grandTotal: 'সর্বমোট',
            paid: 'পরিশোধিত',
            balance: 'বাকি (বকেয়া)',
            inWords: 'কথায়',
            notes: 'নোট / শর্তাবলী',
            custSig: 'গ্রাহকের স্বাক্ষর',
            authSig: 'অনুমোদিত স্বাক্ষর',
            only: 'মাত্র',
            receiptSum: 'মোট পরিমাণ',
            receiptFor: 'বাবদ গ্রহণ করা হলো'
        }
    };

    const today = new Date().toISOString().slice(0, 10);
    const defaultState = () => ({
        mode: 'invoice',
        lang: 'en',
        currency: 'BDT',
        accent: 'blue',
        logo: '',
        bizName: 'Royal Technologies',
        bizAddress: 'Dhaka, Bangladesh',
        bizPhone: '+880 1700-000000',
        bizEmail: 'info@royaltechbd.com',
        bizWeb: 'https://www.royaltechbd.com',
        docNumber: 'INV-2026-001',
        status: 'UNPAID',
        issueDate: today,
        dueDate: today,
        clientName: 'Sample Client Ltd.',
        clientAddress: 'Banani, Dhaka',
        clientPhone: '+880 1800-000000',
        clientEmail: 'client@example.com',
        items: [
            { desc: 'Website Design & Development', qty: 1, price: 25000 },
            { desc: 'Domain & Cloud Hosting (1 Year)', qty: 1, price: 5000 }
        ],
        discountType: 'percent',
        discountVal: 0,
        taxPct: 0,
        shippingVal: 0,
        paidVal: 0,
        paymentMethod: 'Bank Transfer / bKash',
        notes: 'Thank you for your business!'
    });

    let state = defaultState();

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    let toastTimer = null;
    function showToast(msg) {
        const el = $('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    // Number to Words (English + South Asian Lakh/Crore)
    const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigitsEn(n) {
        if (n < 20) return EN_ONES[n];
        return EN_TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + EN_ONES[n % 10] : '');
    }
    function threeDigitsEn(n) {
        const h = Math.floor(n / 100);
        const r = n % 100;
        return (h ? EN_ONES[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? twoDigitsEn(r) : '');
    }
    function numberToWordsEn(num, southAsian = true) {
        num = Math.floor(Math.abs(num));
        if (num === 0) return 'Zero';
        const parts = [];
        if (southAsian) {
            const crore = Math.floor(num / 10000000); num %= 10000000;
            const lakh = Math.floor(num / 100000); num %= 100000;
            const thousand = Math.floor(num / 1000); num %= 1000;
            if (crore) parts.push(`${numberToWordsEn(crore, true)} Crore`);
            if (lakh) parts.push(`${twoDigitsEn(lakh)} Lakh`);
            if (thousand) parts.push(`${twoDigitsEn(thousand)} Thousand`);
            if (num) parts.push(threeDigitsEn(num));
        } else {
            const billion = Math.floor(num / 1000000000); num %= 1000000000;
            const million = Math.floor(num / 1000000); num %= 1000000;
            const thousand = Math.floor(num / 1000); num %= 1000;
            if (billion) parts.push(`${threeDigitsEn(billion)} Billion`);
            if (million) parts.push(`${threeDigitsEn(million)} Million`);
            if (thousand) parts.push(`${threeDigitsEn(thousand)} Thousand`);
            if (num) parts.push(threeDigitsEn(num));
        }
        return parts.join(' ').trim();
    }

    // Bangla number to words (0-99 complete lookup for clean wording)
    const BN_NUMS = [
        'শূন্য','এক','দুই','তিন','চার','পাঁচ','ছয়','সাত','আট','নয়',
        'দশ','এগারো','বারো','তেরো','চৌদ্দ','পনেরো','ষোলো','সতেরো','আঠারো','উনিশ',
        'বিশ','একুশ','বাইশ','তেইশ','চব্বিশ','পঁচিশ','ছাব্বিশ','সাতাশ','আটাশ','ঊনত্রিশ',
        'ত্রিশ','একত্রিশ','বত্রিশ','তেত্রিশ','চৌত্রিশ','পঁয়ত্রিশ','ছত্রিশ','সাঁইত্রিশ','আটত্রিশ','ঊনচল্লিশ',
        'চল্লিশ','একচল্লিশ','বিয়াল্লিশ','তেতাল্লিশ','চুয়াল্লিশ','পঁয়তাল্লিশ','ছেচল্লিশ','সাতচল্লিশ','আটচল্লিশ','ঊনপঞ্চাশ',
        'পঞ্চাশ','একান্ন','বায়ান্ন','তিপ্পান্ন','চুয়ান্ন','পঞ্চান্ন','ছাপ্পান্ন','সাতান্ন','আটান্ন','ঊনষাট',
        'ষাট','একষট্টি','বাষট্টি','তেষট্টি','চৌষট্টি','পঁয়ষট্টি','ছেষট্টি','সাতষট্টি','আটষট্টি','ঊনসত্তর',
        'সত্তর','একাত্তর','বাহাত্তর','তিয়াত্তর','চুয়াত্তর','পঁচাত্তর','ছিয়াত্তর','সাতাত্তর','আটাত্তর','ঊনআশি',
        'আশি','একাশি','বিরাশি','তিরাশি','চুরাশি','পঁচাশি','ছিয়াশি','সাতাশি','আটাশি','ঊননব্বই',
        'নব্বই','একানব্বই','বিরানব্বই','তিরানব্বই','চুরানব্বই','পঁচানব্বই','ছিয়ানব্বই','সাতানব্বই','আটানব্বই','নিরানব্বই'
    ];
    function numberToWordsBn(num) {
        num = Math.floor(Math.abs(num));
        if (num === 0) return 'শূন্য';
        if (num < 100) return BN_NUMS[num];
        const parts = [];
        const crore = Math.floor(num / 10000000); num %= 10000000;
        const lakh = Math.floor(num / 100000); num %= 100000;
        const thousand = Math.floor(num / 1000); num %= 1000;
        const hundred = Math.floor(num / 100); num %= 100;
        if (crore) parts.push(`${numberToWordsBn(crore)} কোটি`);
        if (lakh) parts.push(`${BN_NUMS[lakh]} লক্ষ`);
        if (thousand) parts.push(`${BN_NUMS[thousand]} হাজার`);
        if (hundred) parts.push(`${BN_NUMS[hundred]} শত`);
        if (num) parts.push(BN_NUMS[num]);
        return parts.join(' ').trim();
    }

    function amountInWords(amount) {
        const cur = CURRENCIES[state.currency] || CURRENCIES.BDT;
        const rounded = Math.max(0, Number(amount) || 0);
        const whole = Math.floor(rounded);
        const frac = Math.round((rounded - whole) * 100);
        if (state.lang === 'bn') {
            let txt = `${numberToWordsBn(whole)} ${cur.nameBn}`;
            if (frac > 0) txt += ` ${numberToWordsBn(frac)} ${cur.subBn}`;
            return `${txt} ${LABELS.bn.only}`;
        }
        let txt = `${numberToWordsEn(whole, cur.southAsian)} ${cur.nameEn}`;
        if (frac > 0) txt += ` and ${twoDigitsEn(frac)} ${cur.subEn}`;
        return `${txt} ${LABELS.en.only}`;
    }

    function formatMoney(n) {
        const cur = CURRENCIES[state.currency] || CURRENCIES.BDT;
        const val = Number(n) || 0;
        const formatted = val.toLocaleString(cur.southAsian ? 'en-IN' : 'en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        return `${cur.symbol}${formatted}`;
    }

    function calcTotals() {
        const subtotal = state.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
        const discAmt = state.discountType === 'percent'
            ? subtotal * ((Number(state.discountVal) || 0) / 100)
            : (Number(state.discountVal) || 0);
        const taxable = Math.max(0, subtotal - discAmt);
        const taxAmt = taxable * ((Number(state.taxPct) || 0) / 100);
        const shipping = Number(state.shippingVal) || 0;
        const grand = taxable + taxAmt + shipping;
        const paid = Number(state.paidVal) || 0;
        const balance = Math.max(0, grand - paid);
        return { subtotal, discAmt, taxAmt, shipping, grand, paid, balance };
    }

    // Theme
    function applyTheme(t) {
        const theme = t === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        const icon = $('themeToggle').querySelector('.theme-icon');
        if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
        try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    }

    function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
        if (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) saved = 'dark';
        applyTheme(saved || 'light');
        $('themeToggle').addEventListener('click', () => {
            applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        });
    }

    // Sync state <-> form
    const FIELD_MAP = [
        ['langSelect', 'lang'], ['currencySelect', 'currency'], ['accentSelect', 'accent'],
        ['bizName', 'bizName'], ['bizAddress', 'bizAddress'], ['bizPhone', 'bizPhone'],
        ['bizEmail', 'bizEmail'], ['bizWeb', 'bizWeb'],
        ['docNumber', 'docNumber'], ['docStatus', 'status'],
        ['issueDate', 'issueDate'], ['dueDate', 'dueDate'],
        ['clientName', 'clientName'], ['clientAddress', 'clientAddress'],
        ['clientPhone', 'clientPhone'], ['clientEmail', 'clientEmail'],
        ['discountType', 'discountType'], ['discountVal', 'discountVal'],
        ['taxPct', 'taxPct'], ['shippingVal', 'shippingVal'], ['paidVal', 'paidVal'],
        ['paymentMethod', 'paymentMethod'], ['notesInput', 'notes']
    ];

    function syncFormFromState() {
        FIELD_MAP.forEach(([id, key]) => { $(id).value = state[key] ?? ''; });
        document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
        $('clearLogoBtn').hidden = !state.logo;
        renderItemsEditor();
        renderPreview();
    }

    function renderItemsEditor() {
        const box = $('itemsEditor');
        box.innerHTML = state.items.map((it, idx) => `
            <div class="item-row">
                <input type="text" class="text-input" data-k="desc" data-idx="${idx}" placeholder="Item description" value="${escapeHtml(it.desc)}">
                <input type="number" class="text-input" data-k="qty" data-idx="${idx}" min="0" step="any" value="${escapeHtml(it.qty)}" title="Quantity">
                <input type="number" class="text-input" data-k="price" data-idx="${idx}" min="0" step="any" value="${escapeHtml(it.price)}" title="Unit price">
                <div class="item-actions">
                    <button type="button" class="btn btn-ghost btn-xs" data-dup="${idx}" title="Duplicate row">⧉</button>
                    <button type="button" class="btn btn-ghost btn-xs" data-del="${idx}" title="Delete row" ${state.items.length <= 1 ? 'disabled' : ''}>✕</button>
                </div>
            </div>
        `).join('');

        box.querySelectorAll('input').forEach((inp) => {
            inp.addEventListener('input', () => {
                const idx = Number(inp.dataset.idx);
                const k = inp.dataset.k;
                state.items[idx][k] = k === 'desc' ? inp.value : (Number(inp.value) || 0);
                renderPreview();
            });
        });
        box.querySelectorAll('[data-dup]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.dup);
                state.items.splice(idx + 1, 0, { ...state.items[idx] });
                renderItemsEditor();
                renderPreview();
            });
        });
        box.querySelectorAll('[data-del]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.items.splice(Number(btn.dataset.del), 1);
                renderItemsEditor();
                renderPreview();
            });
        });
    }

    function renderPreview() {
        const L = LABELS[state.lang] || LABELS.en;
        const t = calcTotals();
        const sheet = $('a4Preview');
        sheet.className = `a4-sheet theme-${state.accent}`;

        const docTitle = state.mode === 'quotation' ? L.quotation : (state.mode === 'receipt' ? L.receipt : L.invoice);
        const partyLabel = state.mode === 'quotation' ? L.quoteFor : (state.mode === 'receipt' ? L.receivedFrom : L.billTo);
        const date2Label = state.mode === 'quotation' ? L.validUntil : L.dueDate;

        const logoHtml = state.logo
            ? `<img src="${state.logo}" alt="Logo" class="inv-logo">`
            : '';

        const headerHtml = `
            <div class="inv-top">
                <div>
                    ${logoHtml}
                    <h2 class="inv-biz-name">${escapeHtml(state.bizName || 'Your Business')}</h2>
                    <div class="inv-biz-meta">
                        ${state.bizAddress ? escapeHtml(state.bizAddress) + '<br>' : ''}
                        ${[state.bizPhone, state.bizEmail].filter(Boolean).map(escapeHtml).join(' &bull; ')}
                        ${state.bizWeb ? '<br>' + escapeHtml(state.bizWeb) : ''}
                    </div>
                </div>
                <div class="inv-doc-box">
                    <h3 class="inv-doc-title">${escapeHtml(docTitle)}</h3>
                    <div class="inv-doc-num"># ${escapeHtml(state.docNumber)}</div>
                    <span class="inv-status ${escapeHtml(state.status)}">${escapeHtml(state.status)}</span>
                </div>
            </div>
        `;

        if (state.mode === 'receipt') {
            const amt = t.paid > 0 ? t.paid : t.grand;
            const purpose = state.items.map((i) => i.desc).filter(Boolean).join(', ') || 'Payment';
            sheet.innerHTML = `
                ${headerHtml}
                <div class="inv-parties">
                    <div>
                        <div class="inv-label">${escapeHtml(partyLabel)}</div>
                        <strong>${escapeHtml(state.clientName)}</strong><br>
                        <span style="color:#475569;font-size:0.82rem">
                            ${state.clientAddress ? escapeHtml(state.clientAddress) + '<br>' : ''}
                            ${[state.clientPhone, state.clientEmail].filter(Boolean).map(escapeHtml).join(' &bull; ')}
                        </span>
                    </div>
                    <div>
                        <table class="inv-dates-table">
                            <tr><td>${escapeHtml(L.issueDate)}</td><td>${escapeHtml(state.issueDate)}</td></tr>
                            ${state.paymentMethod ? `<tr><td>${escapeHtml(L.paymentMethod)}</td><td>${escapeHtml(state.paymentMethod)}</td></tr>` : ''}
                        </table>
                    </div>
                </div>
                <div class="inv-receipt-box">
                    ${escapeHtml(partyLabel)} <span class="inv-receipt-line">${escapeHtml(state.clientName)}</span>
                    ${escapeHtml(L.receiptSum)} <span class="inv-receipt-line">${escapeHtml(formatMoney(amt))}</span>
                    (${escapeHtml(amountInWords(amt))})
                    ${escapeHtml(L.receiptFor)} <span class="inv-receipt-line">${escapeHtml(purpose)}</span>.
                </div>
                <div class="inv-words"><strong>${escapeHtml(L.inWords)}:</strong> ${escapeHtml(amountInWords(amt))}</div>
                ${state.notes ? `<div class="inv-notes"><strong>${escapeHtml(L.notes)}:</strong><br>${escapeHtml(state.notes)}</div>` : ''}
                <div class="inv-sign-row">
                    <div class="inv-sign-box">${escapeHtml(L.custSig)}</div>
                    <div class="inv-sign-box">${escapeHtml(L.authSig)}</div>
                </div>
            `;
            return;
        }

        const rowsHtml = state.items.map((it, idx) => {
            const line = (Number(it.qty) || 0) * (Number(it.price) || 0);
            return `
                <tr>
                    <td>${idx + 1}. ${escapeHtml(it.desc || '—')}</td>
                    <td class="num">${escapeHtml(it.qty)}</td>
                    <td class="num">${escapeHtml(formatMoney(it.price))}</td>
                    <td class="num">${escapeHtml(formatMoney(line))}</td>
                </tr>
            `;
        }).join('');

        sheet.innerHTML = `
            ${headerHtml}
            <div class="inv-parties">
                <div>
                    <div class="inv-label">${escapeHtml(partyLabel)}</div>
                    <strong>${escapeHtml(state.clientName || 'Client Name')}</strong><br>
                    <span style="color:#475569;font-size:0.82rem">
                        ${state.clientAddress ? escapeHtml(state.clientAddress) + '<br>' : ''}
                        ${[state.clientPhone, state.clientEmail].filter(Boolean).map(escapeHtml).join(' &bull; ')}
                    </span>
                </div>
                <div>
                    <table class="inv-dates-table">
                        <tr><td>${escapeHtml(L.issueDate)}</td><td>${escapeHtml(state.issueDate)}</td></tr>
                        <tr><td>${escapeHtml(date2Label)}</td><td>${escapeHtml(state.dueDate)}</td></tr>
                        ${state.paymentMethod ? `<tr><td>${escapeHtml(L.paymentMethod)}</td><td>${escapeHtml(state.paymentMethod)}</td></tr>` : ''}
                    </table>
                </div>
            </div>
            <table class="inv-table">
                <thead>
                    <tr>
                        <th>${escapeHtml(L.desc)}</th>
                        <th class="num" style="width:70px">${escapeHtml(L.qty)}</th>
                        <th class="num" style="width:120px">${escapeHtml(L.rate)}</th>
                        <th class="num" style="width:130px">${escapeHtml(L.amount)}</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
            <div class="inv-bottom">
                <div>
                    <div class="inv-words"><strong>${escapeHtml(L.inWords)}:</strong> ${escapeHtml(amountInWords(t.grand))}</div>
                    ${state.notes ? `<div class="inv-notes"><strong>${escapeHtml(L.notes)}:</strong><br>${escapeHtml(state.notes)}</div>` : ''}
                </div>
                <table class="inv-totals">
                    <tr><td>${escapeHtml(L.subtotal)}</td><td>${escapeHtml(formatMoney(t.subtotal))}</td></tr>
                    ${t.discAmt > 0 ? `<tr><td>${escapeHtml(L.discount)}${state.discountType === 'percent' ? ` (${state.discountVal}%)` : ''}</td><td>-${escapeHtml(formatMoney(t.discAmt))}</td></tr>` : ''}
                    ${t.taxAmt > 0 ? `<tr><td>${escapeHtml(L.tax)} (${state.taxPct}%)</td><td>${escapeHtml(formatMoney(t.taxAmt))}</td></tr>` : ''}
                    ${t.shipping > 0 ? `<tr><td>${escapeHtml(L.shipping)}</td><td>${escapeHtml(formatMoney(t.shipping))}</td></tr>` : ''}
                    <tr class="grand"><td>${escapeHtml(L.grandTotal)}</td><td>${escapeHtml(formatMoney(t.grand))}</td></tr>
                    ${t.paid > 0 ? `<tr><td>${escapeHtml(L.paid)}</td><td>${escapeHtml(formatMoney(t.paid))}</td></tr>` : ''}
                    ${t.paid > 0 ? `<tr class="balance"><td>${escapeHtml(L.balance)}</td><td>${escapeHtml(formatMoney(t.balance))}</td></tr>` : ''}
                </table>
            </div>
            <div class="inv-sign-row">
                <div class="inv-sign-box">${escapeHtml(L.custSig)}</div>
                <div class="inv-sign-box">${escapeHtml(L.authSig)}</div>
            </div>
        `;
    }

    // Drafts in localStorage
    function getDrafts() {
        try {
            const obj = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '{}');
            return obj && typeof obj === 'object' ? obj : {};
        } catch (_) { return {}; }
    }
    function saveDrafts(obj) {
        try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(obj)); } catch (_) {
            showToast('Storage full — try a smaller logo image.');
        }
    }
    function refreshDraftSelect() {
        const drafts = getDrafts();
        const keys = Object.keys(drafts);
        $('draftsSelect').innerHTML = '<option value="">Load Saved Draft…</option>' +
            keys.map((k) => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
    }

    // Events
    function initEvents() {
        FIELD_MAP.forEach(([id, key]) => {
            $(id).addEventListener('input', () => {
                state[key] = $(id).type === 'number' ? (Number($(id).value) || 0) : $(id).value;
                renderPreview();
            });
            $(id).addEventListener('change', () => {
                state[key] = $(id).type === 'number' ? (Number($(id).value) || 0) : $(id).value;
                renderPreview();
            });
        });

        document.querySelectorAll('[data-mode]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.mode = btn.dataset.mode;
                const prefix = state.mode === 'quotation' ? 'QUO' : (state.mode === 'receipt' ? 'MR' : 'INV');
                if (/^(INV|QUO|MR)-/.test(state.docNumber)) {
                    state.docNumber = state.docNumber.replace(/^(INV|QUO|MR)-/, `${prefix}-`);
                    $('docNumber').value = state.docNumber;
                }
                if (state.mode === 'receipt') {
                    state.status = 'PAID';
                    $('docStatus').value = 'PAID';
                }
                document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b === btn));
                renderPreview();
            });
        });

        $('addItemBtn').addEventListener('click', () => {
            state.items.push({ desc: '', qty: 1, price: 0 });
            renderItemsEditor();
            renderPreview();
        });

        $('logoInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                state.logo = reader.result;
                $('clearLogoBtn').hidden = false;
                renderPreview();
                showToast('Logo added!');
            };
            reader.readAsDataURL(file);
            e.target.value = '';
        });
        $('clearLogoBtn').addEventListener('click', () => {
            state.logo = '';
            $('clearLogoBtn').hidden = true;
            renderPreview();
        });

        $('saveDraftBtn').addEventListener('click', () => {
            const key = `${state.docNumber || 'DOC'} — ${state.clientName || 'Client'}`;
            const drafts = getDrafts();
            drafts[key] = JSON.parse(JSON.stringify(state));
            saveDrafts(drafts);
            refreshDraftSelect();
            $('draftsSelect').value = key;
            showToast(`Saved draft: ${key}`);
        });

        $('draftsSelect').addEventListener('change', () => {
            const key = $('draftsSelect').value;
            if (!key) return;
            const drafts = getDrafts();
            if (drafts[key]) {
                state = { ...defaultState(), ...drafts[key] };
                syncFormFromState();
                showToast(`Loaded draft: ${key}`);
            }
        });

        $('deleteDraftBtn').addEventListener('click', () => {
            const key = $('draftsSelect').value;
            if (!key) return showToast('Select a draft to delete.');
            const drafts = getDrafts();
            delete drafts[key];
            saveDrafts(drafts);
            refreshDraftSelect();
            showToast('Draft deleted.');
        });

        $('exportJsonBtn').addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${(state.docNumber || 'invoice').replace(/[^a-z0-9-_]/gi, '_')}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Exported JSON backup!');
        });

        $('importJsonInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const parsed = JSON.parse(reader.result);
                    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
                    state = { ...defaultState(), ...parsed };
                    syncFormFromState();
                    showToast('Imported document successfully!');
                } catch (_) {
                    showToast('Invalid JSON backup file.');
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });

        $('resetBtn').addEventListener('click', () => {
            state = defaultState();
            syncFormFromState();
            showToast('Reset to default template.');
        });

        $('printBtn').addEventListener('click', () => window.print());
    }

    initTheme();
    refreshDraftSelect();
    initEvents();
    syncFormFromState();
})();
