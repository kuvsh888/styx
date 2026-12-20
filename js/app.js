(function () {
  'use strict';

  /* ==========================================================================
     НАСТРОЙКИ ЦЕН КАЛЬКУЛЯТОРА «СТИКС» (г. Павловск)
     ========================================================================== */
  const PRICING = {
    funeral: {
      formats: {
        burial: { label: 'Захоронение (Павловск / район)', price: 0 },
        family: { label: 'Семейное захоронение (подготовка участка)', price: 4000 }
      },
      packages: {
        econom: {
          label: 'Комплекс «Базовый»',
          price: 14000,
          items: [
            'Гроб, обитый тканью, покрывало и подушка',
            'Крест деревянный с именной табличкой',
            'Оформление заказа и первичных документов'
          ]
        },
        standard: {
          label: 'Комплекс «Стандарт»',
          price: 29000,
          items: [
            'Гроб с комбинированной отделкой, постель и покрывало',
            'Венок с траурной лентой и крест на могилу',
            'Ритуальная одежда и подача катафалка по городу'
          ]
        },
        extended: {
          label: 'Комплекс «Полный»',
          price: 48000,
          items: [
            'Лакированный гроб из массива дерева',
            'Два венка с лентами, крест и полный комплект текстиля',
            'Сопровождение церемонии, транспорт и бригада выноса'
          ]
        }
      },
      extras: {
        workers: { label: 'Рабочие ритуальных услуг', price: 6000 },
        transport: { label: 'Катафальный транспорт', price: 4500 },
        hall: { label: 'Поминальный зал', price: 11000 },
        documents: { label: 'Сбор справок и оформление', price: 3000 }
      }
    },
    cargo: {
      directions: {
        region: { label: 'Воронежская область', price: 8500 },
        rf: { label: 'В другой регион РФ', price: 14000 },
        meet: { label: 'Встреча в Павловске', price: 10500 }
      },
      distances: {
        d200: { label: 'Дистанция: до 200 км (область)', price: 0 },
        d600: { label: 'Дистанция: 200–600 км', price: 15000 },
        d1500: { label: 'Дистанция: 600–1500 км', price: 34000 },
        d1500plus: { label: 'Дистанция: свыше 1500 км', price: 58000 }
      },
      transports: {
        auto: { label: 'Доставка: специализированный автотранспорт', price: 0 },
        avia: { label: 'Доставка: авиаперевозка (через аэропорт)', price: 29000 }
      },
      prep: {
        zinc: { label: 'Цинковый вкладыш и герметичная опайка', price: 13500 },
        docs: { label: 'Полный пакет справок (ЗАГС, СЭС, морг)', price: 5500 }
      }
    }
  };

  const TARGET_EMAIL = 'Styx-ch@mail.ru';

  /* ==========================================================================
     СОСТОЯНИЕ КАЛЬКУЛЯТОРА
     ========================================================================== */
  const calcState = {
    activeTab: 'funeral',
    total: 14000,
    totalFormatted: 'от 14 000 ₽',
    summaryLines: [],
    attachCalcToModal: false
  };

  function formatRub(amount) {
    return 'от ' + amount.toLocaleString('ru-RU') + ' ₽';
  }

  function getCheckedValue(name) {
    const el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function getCheckedValues(name) {
    return Array.from(document.querySelectorAll('input[name="' + name + '"]:checked')).map(function (el) {
      return el.value;
    });
  }

  function recalculate() {
    const totalEl = document.getElementById('calc-total');
    const breakdownEl = document.getElementById('calc-breakdown');
    const modeLabelEl = document.getElementById('calc-mode-label');

    if (!totalEl || !breakdownEl) return;

    let total = 0;
    const displayItems = [];
    const summaryLines = [];

    if (calcState.activeTab === 'funeral') {
      const formatKey = getCheckedValue('funeral_format') || 'burial';
      const packageKey = getCheckedValue('funeral_package') || 'econom';
      const extraKeys = getCheckedValues('funeral_extra');

      const formatCfg = PRICING.funeral.formats[formatKey];
      const packageCfg = PRICING.funeral.packages[packageKey];

      total += formatCfg.price + packageCfg.price;
      if (modeLabelEl) modeLabelEl.textContent = 'В выбранный вариант входит';

      displayItems.push('Формат: ' + formatCfg.label);
      displayItems.push(packageCfg.label);
      packageCfg.items.forEach(function (item) {
        displayItems.push(item);
      });

      summaryLines.push('Раздел: Организация похорон');
      summaryLines.push('Формат: ' + formatCfg.label);
      summaryLines.push('Комплекс: ' + packageCfg.label);

      if (extraKeys.length > 0) {
        const extraNames = [];
        extraKeys.forEach(function (key) {
          const extraCfg = PRICING.funeral.extras[key];
          if (extraCfg) {
            total += extraCfg.price;
            displayItems.push('Дополнительно: ' + extraCfg.label);
            extraNames.push(extraCfg.label);
          }
        });
        summaryLines.push('Дополнительно: ' + extraNames.join(', '));
      }
    } else {
      const dirKey = getCheckedValue('cargo_direction') || 'region';
      const distKey = getCheckedValue('cargo_distance') || 'd200';
      const transKey = getCheckedValue('cargo_transport') || 'auto';
      const prepKeys = getCheckedValues('cargo_prep');

      const dirCfg = PRICING.cargo.directions[dirKey];
      const distCfg = PRICING.cargo.distances[distKey];
      const transCfg = PRICING.cargo.transports[transKey];

      total += dirCfg.price + distCfg.price + transCfg.price;
      if (modeLabelEl) modeLabelEl.textContent = 'Состав перевозки «Груз 200»';

      displayItems.push('Маршрут: ' + dirCfg.label);
      displayItems.push(distCfg.label);
      displayItems.push(transCfg.label);

      summaryLines.push('Раздел: Перевозка «Груз 200»');
      summaryLines.push('Маршрут: ' + dirCfg.label);
      summaryLines.push(distCfg.label);
      summaryLines.push(transCfg.label);

      if (prepKeys.length > 0) {
        const prepNames = [];
        prepKeys.forEach(function (key) {
          const prepCfg = PRICING.cargo.prep[key];
          if (prepCfg) {
            total += prepCfg.price;
            displayItems.push(prepCfg.label);
            prepNames.push(prepCfg.label);
          }
        });
        summaryLines.push('Подготовка: ' + prepNames.join(', '));
      } else {
        displayItems.push('Круглосуточная логистика и координация маршрута');
      }
    }

    calcState.total = total;
    calcState.totalFormatted = formatRub(total);
    calcState.summaryLines = summaryLines;

    totalEl.textContent = calcState.totalFormatted;

    breakdownEl.innerHTML = '';
    displayItems.forEach(function (text) {
      const li = document.createElement('li');
      li.textContent = text;
      breakdownEl.appendChild(li);
    });
  }

  function switchCalcTab(target) {
    const tabButtons = document.querySelectorAll('[data-calc-tab]');
    const funeralPanel = document.getElementById('panel-funeral');
    const cargoPanel = document.getElementById('panel-cargo');

    calcState.activeTab = target;

    tabButtons.forEach(function (b) {
      const active = b.getAttribute('data-calc-tab') === target;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (funeralPanel && cargoPanel) {
      const isFuneral = target === 'funeral';
      funeralPanel.hidden = !isFuneral;
      funeralPanel.classList.toggle('is-active', isFuneral);
      cargoPanel.hidden = isFuneral;
      cargoPanel.classList.toggle('is-active', !isFuneral);
    }

    recalculate();
  }

  function initCalculator() {
    document.querySelectorAll('[data-calc-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchCalcTab(btn.getAttribute('data-calc-tab'));
      });
    });

    const calcSection = document.getElementById('calculator');
    if (calcSection) {
      calcSection.addEventListener('change', function (e) {
        if (e.target && e.target.matches('input[type="radio"], input[type="checkbox"]')) {
          recalculate();
        }
      });
    }

    const jumpCargoBtn = document.getElementById('btn-jump-cargo-calc');
    if (jumpCargoBtn && calcSection) {
      jumpCargoBtn.addEventListener('click', function () {
        switchCalcTab('cargo');
        calcSection.scrollIntoView({ behavior: 'smooth' });
      });
    }

    recalculate();
  }

  /* ==========================================================================
     КАТАЛОГ ТОВАРОВ (ФИЛЬТРАЦИЯ ПО КАТЕГОРИЯМ)
     ========================================================================== */
  function initCatalogTabs() {
    const tabs = document.querySelectorAll('[data-catalog-cat]');
    const cards = document.querySelectorAll('#catalog-grid .goods-card');
    if (!tabs.length || !cards.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const category = tab.getAttribute('data-catalog-cat');

        tabs.forEach(function (t) {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        cards.forEach(function (card) {
          const cardCat = card.getAttribute('data-category');
          card.hidden = !(category === 'all' || cardCat === category);
        });
      });
    });
  }

  /* ==========================================================================
     МОБИЛЬНОЕ МЕНЮ
     ========================================================================== */
  function initMobileMenu() {
    const burger = document.getElementById('burger-btn');
    const menu = document.getElementById('mobile-menu');
    if (!burger || !menu) return;

    function closeMenu() {
      menu.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
    }

    burger.addEventListener('click', function () {
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      burger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      burger.setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && !menu.hidden) {
        closeMenu();
      }
    });
  }

  /* ==========================================================================
     МАСКА ТЕЛЕФОНА +7
     ========================================================================== */
  function normalizePhoneDigits(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits[0] === '8') {
      digits = '7' + digits.slice(1);
    } else if (digits[0] === '9') {
      digits = '7' + digits;
    } else if (digits[0] !== '7') {
      digits = '7' + digits;
    }
    return digits.slice(0, 11);
  }

  function formatRussianPhone(raw) {
    const digits = normalizePhoneDigits(raw);
    if (!digits) return '';

    let formatted = '+7';
    const body = digits.slice(1);
    if (body.length > 0) {
      formatted += ' (' + body.slice(0, 3);
    }
    if (body.length >= 3) {
      formatted += ')';
    }
    if (body.length > 3) {
      formatted += ' ' + body.slice(3, 6);
    }
    if (body.length > 6) {
      formatted += '-' + body.slice(6, 8);
    }
    if (body.length > 8) {
      formatted += '-' + body.slice(8, 10);
    }
    return formatted;
  }

  function isValidRussianPhone(value) {
    const digits = String(value || '').replace(/\D/g, '');
    return digits.length === 11 && (digits[0] === '7' || digits[0] === '8');
  }

  function initPhoneMasks() {
    document.querySelectorAll('input[type="tel"]').forEach(function (input) {
      input.addEventListener('focus', function () {
        if (!input.value.trim()) {
          input.value = '+7 (';
        }
      });

      input.addEventListener('blur', function () {
        if (input.value === '+7 (' || input.value === '+7') {
          input.value = '';
        }
      });

      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
        input.value = formatRussianPhone(input.value);
      });
    });
  }

  /* ==========================================================================
     МОДАЛЬНЫЕ ОКНА
     ========================================================================== */
  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(function (modal) {
      modal.hidden = true;
    });
    document.body.style.overflow = '';
  }

  function openModalById(id) {
    closeAllModals();
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const firstInput = modal.querySelector('input[type="tel"]');
    if (firstInput) {
      setTimeout(function () {
        firstInput.focus();
      }, 40);
    }
  }

  function resetModalFormState(options) {
    const formView = document.getElementById('request-modal-form-view');
    const resultView = document.getElementById('request-modal-result-view');
    const titleEl = document.getElementById('request-modal-title');
    const contextEl = document.getElementById('request-modal-context');
    const sourceInput = document.getElementById('modal-source');
    const serviceInput = document.getElementById('modal-service');
    const form = document.getElementById('modal-form');

    if (formView) formView.hidden = false;
    if (resultView) resultView.hidden = true;

    if (form) {
      const statusBox = form.querySelector('.form-status');
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.textContent = '';
      }
      const startedAt = form.querySelector('input[name="form_started_at"]');
      if (startedAt) {
        startedAt.value = String(Math.floor(Date.now() / 1000));
      }
      const preferred = options.preferred || 'MAX';
      const radio = form.querySelector('input[name="contact_method"][value="' + preferred + '"]');
      if (radio) radio.checked = true;
    }

    if (titleEl) {
      titleEl.textContent = options.title || 'Отправить заявку';
    }

    if (sourceInput) {
      sourceInput.value = options.source || 'Модальная форма';
    }

    if (serviceInput) {
      serviceInput.value = options.service || '';
    }

    if (contextEl) {
      if (options.contextText) {
        contextEl.textContent = options.contextText;
        contextEl.hidden = false;
      } else {
        contextEl.textContent = '';
        contextEl.hidden = true;
      }
    }
  }

  function initModals() {
    document.querySelectorAll('[data-open-modal]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const type = trigger.getAttribute('data-open-modal');
        if (type === 'privacy') {
          openModalById('privacy-modal');
          return;
        }

        if (type === 'request') {
          calcState.attachCalcToModal = false;
          const title = trigger.getAttribute('data-modal-title') || 'Оставить заявку';
          const service = trigger.getAttribute('data-service') || '';
          const preferred = trigger.getAttribute('data-preferred') || 'MAX';
          resetModalFormState({
            title: title,
            source: service ? 'Услуга / каталог СТИКС' : 'Заявка с сайта',
            service: service,
            preferred: preferred,
            contextText: service ? 'Выбрано: ' + service : ''
          });
          openModalById('request-modal');
        }
      });
    });

    const fixCalcBtn = document.getElementById('btn-fix-calc');
    if (fixCalcBtn) {
      fixCalcBtn.addEventListener('click', function () {
        calcState.attachCalcToModal = true;
        const summary = calcState.summaryLines.join(' · ') + ' · Итого: ' + calcState.totalFormatted;
        resetModalFormState({
          title: 'Зафиксировать расчёт',
          source: 'Калькулятор стоимости СТИКС',
          service: calcState.activeTab === 'funeral' ? 'Организация похорон' : 'Перевозка Груз 200',
          preferred: 'MAX',
          contextText: summary
        });
        openModalById('request-modal');
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', closeAllModals);
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeAllModals();
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    });
  }

  /* ==========================================================================
     ОТПРАВКА ФОРМ И ДЕМО-РЕЖИМ (ИМИТАЦИЯ ОТПРАВКИ НА Styx-ch@mail.ru)
     ========================================================================== */
  function buildDemoMailText(payload) {
    const lines = [
      'Кому: ' + TARGET_EMAIL,
      'Тема: Новая заявка — Ритуальная компания «СТИКС» (г. Павловск)',
      'Источник: ' + (payload.source || 'Сайт'),
      'Телефон: ' + payload.phone,
      'Способ связи: ' + (payload.contact_method || 'MAX')
    ];

    if (payload.service) {
      lines.push('Направление / позиция: ' + payload.service);
    }
    if (payload.comment) {
      lines.push('Комментарий: ' + payload.comment);
    }
    if (payload.calc_total) {
      lines.push('Ориентировочная сумма: ' + payload.calc_total);
    }
    if (payload.calc_summary) {
      lines.push('Параметры расчёта:\n' + payload.calc_summary);
    }

    return lines.join('\n');
  }

  function showInlineStatus(form, isError, titleText, demoBodyText) {
    const statusBox = form.querySelector('.form-status');
    if (!statusBox) return;

    statusBox.hidden = false;
    statusBox.classList.remove('is-error', 'is-success');
    statusBox.classList.add(isError ? 'is-error' : 'is-success');
    statusBox.innerHTML = '';

    const msg = document.createElement('div');
    msg.textContent = titleText;
    statusBox.appendChild(msg);

    if (demoBodyText) {
      const card = document.createElement('pre');
      card.className = 'form-status-card';
      card.textContent = demoBodyText;
      statusBox.appendChild(card);
    }
  }

  function showModalResult(isDemo, payload) {
    const formView = document.getElementById('request-modal-form-view');
    const resultView = document.getElementById('request-modal-result-view');
    const badge = document.getElementById('result-badge');
    const title = document.getElementById('result-title');
    const subtitle = document.getElementById('result-subtitle');
    const demoCard = document.getElementById('result-demo-card');
    const demoText = document.getElementById('result-demo-text');

    if (formView) formView.hidden = true;
    if (resultView) resultView.hidden = false;

    if (isDemo) {
      if (badge) badge.textContent = 'Демо-режим';
      if (title) title.textContent = 'Демо-режим: заявка сформирована';
      if (subtitle) {
        subtitle.textContent = 'На локальном сервере без PHP показана имитация письма, которое на рабочем хостинге через send.php будет отправлено на ' + TARGET_EMAIL + '.';
      }
      if (demoCard && demoText) {
        demoText.textContent = buildDemoMailText(payload);
        demoCard.hidden = false;
      }
    } else {
      if (badge) badge.textContent = 'Заявка принята';
      if (title) title.textContent = 'Заявка отправлена на ' + TARGET_EMAIL;
      if (subtitle) {
        subtitle.textContent = 'Дежурный специалист компании «СТИКС» свяжется с вами в ближайшее время.';
      }
      if (demoCard) demoCard.hidden = true;
    }
  }

  function initForms() {
    document.querySelectorAll('form.lead-form').forEach(function (form) {
      const startedInput = form.querySelector('input[name="form_started_at"]');
      if (startedInput && !startedInput.value) {
        startedInput.value = String(Math.floor(Date.now() / 1000));
      }

      form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const phoneInput = form.querySelector('input[name="phone"]');
        const consentInput = form.querySelector('input[name="consent"]');
        const commentInput = form.querySelector('input[name="comment"]');
        const hpInput = form.querySelector('input[name="website"]');
        const submitBtn = form.querySelector('button[type="submit"]');

        if (!phoneInput || !isValidRussianPhone(phoneInput.value)) {
          if (phoneInput) {
            phoneInput.classList.add('is-invalid');
            phoneInput.focus();
          }
          showInlineStatus(form, true, 'Укажите корректный номер телефона в формате +7 (XXX) XXX-XX-XX.');
          return;
        }

        if (consentInput && !consentInput.checked) {
          showInlineStatus(form, true, 'Подтвердите согласие на обработку персональных данных (152-ФЗ).');
          return;
        }

        const methodEl = form.querySelector('input[name="contact_method"]:checked');
        const sourceEl = form.querySelector('input[name="source"]');
        const serviceEl = form.querySelector('input[name="service"]');

        const payload = {
          phone: phoneInput.value.trim(),
          contact_method: methodEl ? methodEl.value : 'MAX',
          comment: commentInput ? commentInput.value.trim() : '',
          source: sourceEl ? sourceEl.value : 'Сайт СТИКС',
          service: serviceEl ? serviceEl.value : '',
          calc_total: form.id === 'modal-form' && calcState.attachCalcToModal ? calcState.totalFormatted : '',
          calc_summary: form.id === 'modal-form' && calcState.attachCalcToModal ? calcState.summaryLines.join('\n') : '',
          website: hpInput ? hpInput.value : '',
          form_started_at: startedInput ? Number(startedInput.value) : 0,
          consent: true
        };

        const originalBtnText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Отправка...';
        }

        let isDemoMode = false;
        let isSuccess = false;
        let serverErrorMsg = '';

        try {
          if (window.location.protocol === 'file:') {
            throw new Error('FILE_PROTOCOL');
          }

          const response = await fetch('send.php', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
          });

          if (response.status === 404 || response.status === 405 || response.status === 501) {
            isDemoMode = true;
          } else {
            const rawText = await response.text();
            let parsed = null;
            try {
              parsed = JSON.parse(rawText);
            } catch (jsonErr) {
              isDemoMode = true;
            }

            if (!isDemoMode && parsed) {
              if (response.ok && parsed.ok) {
                isSuccess = true;
              } else {
                serverErrorMsg = parsed.error || 'Не удалось отправить заявку. Позвоните по номеру 8-905-050-62-94.';
              }
            }
          }
        } catch (networkErr) {
          isDemoMode = true;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }

        if (serverErrorMsg) {
          showInlineStatus(form, true, serverErrorMsg);
          return;
        }

        if (isSuccess || isDemoMode) {
          form.reset();
          if (startedInput) {
            startedInput.value = String(Math.floor(Date.now() / 1000));
          }

          if (form.id === 'modal-form') {
            showModalResult(isDemoMode, payload);
          } else if (isDemoMode) {
            showInlineStatus(
              form,
              false,
              'Демо-режим: сформировано письмо для отправки на ' + TARGET_EMAIL + ':',
              buildDemoMailText(payload)
            );
          } else {
            showInlineStatus(
              form,
              false,
              'Заявка отправлена на ' + TARGET_EMAIL + '. Специалист свяжется с вами в течение 10 минут.'
            );
          }
        }
      });
    });
  }

  /* ==========================================================================
     ИНИЦИАЛИЗАЦИЯ
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initCalculator();
    initCatalogTabs();
    initPhoneMasks();
    initModals();
    initForms();
  });
})();
