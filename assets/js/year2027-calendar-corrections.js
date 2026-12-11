/* Presentation-only date errata. Original editorial archive and calculation are unchanged.
   Verified against the report's Lahiri ephemeris and Africa/Cairo civil dates. */
(function (root) {
  'use strict';
  function forEntry(entry) {
    var month = Number(entry.metadata && entry.metadata.month);
    if (!entry.text || (month !== 1 && month !== 6)) return entry;
    function correct(copy) {
      if (typeof copy !== 'string') return copy;
      if (month === 1) return copy.replace(/24 يناير(?= ينتقل المشتري)/g, '24 يناير بتوقيت القاهرة');
      return copy.replace(/2 يونيو(?=\. ويبدأ عطارد| يدخل زحل)/g, '3 يونيو بتوقيت القاهرة');
    }
    var free = correct(entry.text.free), paid = correct(entry.text.paid);
    if (free === entry.text.free && paid === entry.text.paid) return entry;
    return Object.assign({}, entry, { text: Object.assign({}, entry.text, { free: free, paid: paid }) });
  }
  function apply(model) {
    if (!model || model.calendarErrataApplied || typeof model.assemble !== 'function') return;
    var assemble = model.assemble;
    model.assemble = function (report) {
      return assemble.call(this, report).map(function (section) {
        return section.id === 'months' ? Object.assign({}, section, { entries: section.entries.map(forEntry) }) : section;
      });
    };
    model.calendarErrataApplied = true;
  }
  if (typeof module === 'object' && module.exports) module.exports = { apply: apply, forEntry: forEntry };
  else apply(root.AqYear2027ReadingModel);
})(typeof window === 'object' ? window : globalThis);
