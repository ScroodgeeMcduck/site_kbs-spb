class Calculator {
  constructor() {
    this.currentStep = 1;
    this.totalSteps = 7;
    this.formData = {
      workType: "",
      material: "",
      workMethod: "",
      cuttingMethod: "",
      parameters: [],
      coefficients: [],
      phone: "",
      name: "",
      address: "",
    };

    this.init();
  }

  init() {
    this.updateProgress();
    this.bindEvents();
    this.setupWorkTypeDependencies();
  }

  bindEvents() {
    // Work type change
    document.querySelectorAll('input[name="workType"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        this.formData.workType = e.target.value;
        this.updateWorkMethodStep();
      });
    });

    // Material change
    document.querySelectorAll('input[name="material"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        this.formData.material = e.target.value;
      });
    });

    // Work method change
    document.addEventListener("change", (e) => {
      if (e.target.name === "workMethod") {
        this.formData.workMethod = e.target.value;
        this.updateParametersStep();
      }

      if (e.target.name === "cuttingMethod") {
        this.formData.cuttingMethod = e.target.value;
        this.updateCuttingParametersStep();
      }
    });

    // Navigation
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("nav-btn")) {
        const action = e.target.dataset.action;
        this.handleNavigation(action);
      }
    });

    // Phone input validation and formatting
    const phoneInput = document.getElementById("phoneNumber");
    if (phoneInput) {
      phoneInput.addEventListener("input", (e) => {
        // Оставляем только цифры
        e.target.value = e.target.value.replace(/\D/g, "");

        // Форматирование номера в зависимости от кода страны
        const countryCode = document.getElementById("phoneCode").value;
        this.formatPhoneNumber(e.target, countryCode);

        // Сохраняем полный номер
        const code = document.getElementById("phoneCode").value;
        this.formData.phone = code + e.target.value.replace(/\D/g, "");
      });
    }

    // Обработчик изменения кода страны
    const phoneCodeSelect = document.getElementById("phoneCode");
    if (phoneCodeSelect) {
      phoneCodeSelect.addEventListener("change", (e) => {
        this.updatePhonePlaceholder(e.target.value);

        // Переформатируем номер если он уже введен
        const phoneInput = document.getElementById("phoneNumber");
        if (phoneInput && phoneInput.value) {
          this.formatPhoneNumber(phoneInput, e.target.value);
          this.formData.phone =
            e.target.value + phoneInput.value.replace(/\D/g, "");
        }
      });

      // Установите placeholder при загрузке
      this.updatePhonePlaceholder(phoneCodeSelect.value);
    }

    // Name input validation
    const nameInput = document.getElementById("userName");
    if (nameInput) {
      nameInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/[^a-zA-Zа-яА-Я\s]/g, "");
        if (e.target.value.length === 1) {
          e.target.value = e.target.value.toUpperCase();
        }
        this.formData.name = e.target.value;
      });

      nameInput.addEventListener("blur", (e) => {
        if (e.target.value) {
          e.target.value =
            e.target.value.charAt(0).toUpperCase() +
            e.target.value.slice(1).toLowerCase();
          this.formData.name = e.target.value;
        }
      });
    }

    // Address input
    const addressInput = document.getElementById("userAddress");
    if (addressInput) {
      addressInput.addEventListener("input", (e) => {
        this.formData.address = e.target.value;
      });
    }

    // Coefficients
    document
      .querySelectorAll('input[name="coefficients"]')
      .forEach((checkbox) => {
        checkbox.addEventListener("change", (e) => {
          if (e.target.checked) {
            this.formData.coefficients.push(e.target.value);
          } else {
            this.formData.coefficients = this.formData.coefficients.filter(
              (item) => item !== e.target.value
            );
          }
        });
      });

    // Add parameter button
    const addParamBtn = document.querySelector(".add-parameter-btn");
    if (addParamBtn) {
      addParamBtn.addEventListener("click", () => this.addParameter());
    }
  }

  // Метод для обновления placeholder телефона
  updatePhonePlaceholder(countryCode) {
    const phoneInput = document.getElementById("phoneNumber");
    if (!phoneInput) return;

    const placeholders = {
      "+7": "999 123 45 67",
      "+375": "29 123 45 67",
      "+380": "50 123 45 67",
      "+77": "700 123 45 67",
      "+1": "201 555 0123",
      "+44": "20 1234 5678",
      "+49": "151 12345678",
      "+33": "6 12 34 56 78",
      "+39": "312 345 6789",
      "+34": "612 345 678",
      "+81": "90 1234 5678",
      "+86": "131 2345 6789",
      "+91": "98765 43210",
      "+61": "412 345 678",
      "+55": "11 91234 5678",
    };

    phoneInput.placeholder = placeholders[countryCode] || "Введите номер";
  }

  // Метод для форматирования номера телефона
  formatPhoneNumber(input, countryCode) {
    let value = input.value.replace(/\D/g, "");
    let formattedValue = value;

    // Форматирование для разных стран
    const formats = {
      "+7": (v) => {
        if (v.length <= 3) return v;
        if (v.length <= 6) return `${v.slice(0, 3)} ${v.slice(3)}`;
        if (v.length <= 8)
          return `${v.slice(0, 3)} ${v.slice(3, 6)} ${v.slice(6)}`;
        return `${v.slice(0, 3)} ${v.slice(3, 6)} ${v.slice(6, 8)} ${v.slice(
          8,
          10
        )}`;
      },
      "+1": (v) => {
        if (v.length <= 3) return v;
        if (v.length <= 6) return `${v.slice(0, 3)}-${v.slice(3)}`;
        return `${v.slice(0, 3)}-${v.slice(3, 6)}-${v.slice(6)}`;
      },
      "+44": (v) => {
        if (v.length <= 4) return v;
        if (v.length <= 7) return `${v.slice(0, 4)} ${v.slice(4)}`;
        return `${v.slice(0, 4)} ${v.slice(4, 7)} ${v.slice(7)}`;
      },
      "+375": (v) => {
        if (v.length <= 2) return v;
        if (v.length <= 5) return `${v.slice(0, 2)} ${v.slice(2)}`;
        if (v.length <= 7)
          return `${v.slice(0, 2)} ${v.slice(2, 5)} ${v.slice(5)}`;
        return `${v.slice(0, 2)} ${v.slice(2, 5)} ${v.slice(5, 7)} ${v.slice(
          7
        )}`;
      },
      "+380": (v) => {
        if (v.length <= 2) return v;
        if (v.length <= 5) return `${v.slice(0, 2)} ${v.slice(2)}`;
        if (v.length <= 7)
          return `${v.slice(0, 2)} ${v.slice(2, 5)} ${v.slice(5)}`;
        return `${v.slice(0, 2)} ${v.slice(2, 5)} ${v.slice(5, 7)} ${v.slice(
          7
        )}`;
      },
    };

    if (formats[countryCode]) {
      formattedValue = formats[countryCode](value);
    }

    input.value = formattedValue;
  }

  setupWorkTypeDependencies() {
    this.updateWorkMethodStep();
    this.updateParametersStep();
  }

  updateWorkMethodStep() {
    const workMethodStep = document.getElementById("workMethodStep");
    if (!workMethodStep) return;

    let html =
      '<h3 class="step-title">Как выполнять работы?</h3><div class="radio-group">';

    if (this.formData.workType.includes("бурение")) {
      html += `
                <label class="radio-label">
                    <input type="radio" name="workMethod" value="Бурение отверстий">
                    <span>Бурение отверстий</span>
                </label>
                <label class="radio-label">
                    <input type="radio" name="workMethod" value="Бурение проема">
                    <span>Бурение проёма (Единым блоком)</span>
                </label>
            `;
    } else if (this.formData.workType === "Алмазная резка") {
      html += `
                <div class="radio-group">
                <label class="radio-label">
                    <input type="radio" name="cuttingMethod" value="По погонным метрам">
                    <span>По погонным метрам</span>
                </label>
                <label class="radio-label">
                    <input type="radio" name="cuttingMethod" value="По размерам проема">
                    <span>По размерам проема на куски</span>
                </label>
                </div>
            `;
    }

    html += "</div>";
    workMethodStep.innerHTML = html;
  }

  updateParametersStep() {
    const paramsStep = document.getElementById("parametersStep");
    if (!paramsStep) return;

    let html = '<h3 class="step-title">Параметры работ</h3>';

    if (this.formData.workType.includes("бурение")) {
      if (this.formData.workMethod === "Бурение отверстий") {
        html += `
                    <table class="parameters-table">
                        <thead>
                            <tr>
                                <th>Диаметр (мм.)</th>
                                <th>Глубина отверстия (мм.)</th>
                                <th>Количество отверстий</th>
                            </tr>
                        </thead>
                        <tbody class="parameters-container">
                            <tr class="parameter-row">
                                <td><input type="number" class="parameter-input" name="diameter" placeholder="Диаметр"></td>
                                <td><input type="number" class="parameter-input" name="depth" placeholder="Глубина"></td>
                                <td><input type="number" class="parameter-input" name="quantity" placeholder="Количество" value="1"></td>
                            </tr>
                        </tbody>
                    </table>
                    <button class="add-parameter-btn">Добавить еще отверстие</button>
                `;
      } else if (this.formData.workMethod === "Бурение проема") {
        html += `
                    <table class="parameters-table">
                        <thead>
                            <tr>
                                <th>Ширина проема (см.)</th>
                                <th>Длина проема (см.)</th>
                                <th>Толщина (см.)</th>
                            </tr>
                        </thead>
                        <tbody class="parameters-container">
                            <tr class="parameter-row">
                                <td><input type="number" class="parameter-input" name="width" placeholder="Ширина"></td>
                                <td><input type="number" class="parameter-input" name="length" placeholder="Длина"></td>
                                <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                            </tr>
                        </tbody>
                    </table>
                    <button class="add-parameter-btn">Добавить еще проем</button>
                `;
      }
    } else if (this.formData.workType === "Алмазная резка") {
      if (this.formData.cuttingMethod === "По погонным метрам") {
        html += `
                    <table class="parameters-table">
                        <thead>
                            <tr>
                                <th>Длина реза (м.)</th>
                                <th>Толщина (см.)</th>
                            </tr>
                        </thead>
                        <tbody class="parameters-container">
                            <tr class="parameter-row">
                                <td><input type="number" class="parameter-input" name="length" placeholder="Длина"></td>
                                <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                            </tr>
                        </tbody>
                    </table>
                    <button class="add-parameter-btn">Добавить еще рез</button>
                `;
      } else if (this.formData.cuttingMethod === "По размерам проема") {
        html += `
                    <table class="parameters-table">
                        <thead>
                            <tr>
                                <th>Ширина проема (см.)</th>
                                <th>Высота проема (см.)</th>
                                <th>Толщина (см.)</th>
                            </tr>
                        </thead>
                        <tbody class="parameters-container">
                            <tr class="parameter-row">
                                <td><input type="number" class="parameter-input" name="width" placeholder="Ширина"></td>
                                <td><input type="number" class="parameter-input" name="height" placeholder="Высота"></td>
                                <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                            </tr>
                        </tbody>
                    </table>
                    <button class="add-parameter-btn">Добавить еще проем</button>
                `;
      }
    }

    paramsStep.innerHTML = html;

    // Re-bind add parameter button
    const addParamBtn = document.querySelector(".add-parameter-btn");
    if (addParamBtn) {
      addParamBtn.addEventListener("click", () => this.addParameter());
    }
  }

  updateCuttingParametersStep() {
    this.updateParametersStep();
  }

  handleNavigation(action) {
    switch (action) {
      case "next":
        if (this.validateStep(this.currentStep)) {
          this.saveStepData(this.currentStep);
          this.currentStep++;
          this.updateProgress();
        }
        break;

      case "prev":
        this.currentStep--;
        this.updateProgress();
        break;

      case "whatsapp":
        this.sendToWhatsApp();
        break;

      case "email":
        this.sendToEmail();
        break;
    }
  }

  validateStep(step) {
    // Add validation logic for each step
    return true;
  }

  saveStepData(step) {
    // Save data from current step
  }

  updateProgress() {
    // Update progress indicators
    document.querySelectorAll(".progress-step").forEach((step, index) => {
      const stepNumber = index + 1;
      step.classList.remove("active", "completed");

      if (stepNumber === this.currentStep) {
        step.classList.add("active");
      } else if (stepNumber < this.currentStep) {
        step.classList.add("completed");
      }
    });

    // Show/hide steps
    document.querySelectorAll(".form-step").forEach((step, index) => {
      step.classList.remove("active");
      if (index + 1 === this.currentStep) {
        step.classList.add("active");
      }
    });

    // Update navigation buttons
    this.updateNavigation();
  }

  updateNavigation() {
    const navContainer = document.querySelector(".form-navigation");
    if (!navContainer) return;

    let html = "";

    if (this.currentStep > 1) {
      html += `<button class="nav-btn" data-action="prev">Назад</button>`;
    }

    if (this.currentStep < this.totalSteps) {
      html += `<button class="nav-btn next" data-action="next">Далее</button>`;
    } else {
      html += `
                <button class="nav-btn send" data-action="whatsapp">Отправить на WhatsApp</button>
                <button class="nav-btn email" data-action="email">Отправить на Email</button>
            `;
    }

    navContainer.innerHTML = html;
  }

  addParameter() {
    const paramsContainer = document.querySelector(".parameters-container");

    let newParam;
    if (this.formData.workType.includes("бурение")) {
      if (this.formData.workMethod === "Бурение отверстий") {
        newParam = document.createElement("tr");
        newParam.className = "parameter-row";
        newParam.innerHTML = `
                    <td><input type="number" class="parameter-input" name="diameter" placeholder="Диаметр"></td>
                    <td><input type="number" class="parameter-input" name="depth" placeholder="Глубина"></td>
                    <td><input type="number" class="parameter-input" name="quantity" placeholder="Количество" value="1"></td>
                    <td><button class="remove-param-btn">×</button></td>
                `;
      } else {
        newParam = document.createElement("tr");
        newParam.className = "parameter-row";
        newParam.innerHTML = `
                    <td><input type="number" class="parameter-input" name="width" placeholder="Ширина"></td>
                    <td><input type="number" class="parameter-input" name="length" placeholder="Длина"></td>
                    <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                    <td><button class="remove-param-btn">×</button></td>
                `;
      }
    } else {
      if (this.formData.cuttingMethod === "По погонным метрам") {
        newParam = document.createElement("tr");
        newParam.className = "parameter-row";
        newParam.innerHTML = `
                    <td><input type="number" class="parameter-input" name="length" placeholder="Длина"></td>
                    <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                    <td><button class="remove-param-btn">×</button></td>
                `;
      } else {
        newParam = document.createElement("tr");
        newParam.className = "parameter-row";
        newParam.innerHTML = `
                    <td><input type="number" class="parameter-input" name="width" placeholder="Ширина"></td>
                    <td><input type="number" class="parameter-input" name="height" placeholder="Высота"></td>
                    <td><input type="number" class="parameter-input" name="thickness" placeholder="Толщина"></td>
                    <td><button class="remove-param-btn">×</button></td>
                `;
      }
    }

    paramsContainer.appendChild(newParam);

    newParam
      .querySelector(".remove-param-btn")
      .addEventListener("click", () => {
        newParam.remove();
      });
  }

  sendToWhatsApp() {
    const message = this.generateMessage();
    const phone = "79990266696";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  sendToEmail() {
    try {
      console.log("Начало отправки на email...");

      const message = this.generateMessage();
      console.log("Сообщение для email:", message);

      const formData = {
        access_key: "c8f77058-536b-4b75-a0d3-d44fe03de367",
        subject: "Заявка с калькулятора алмазного бурения",
        message: message,
        name: this.formData.name || "Не указано",
        phone: this.formData.phone || "Не указан",
        address: this.formData.address || "Не указан",
        botcheck: "",
        from_name: "Калькулятор Кристалл БурСервис",
      };

      this.showNotification("Отправляем данные на email...", "info");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formData),
      })
        .then(async (response) => {
          console.log("Ответ от сервера:", response.status);
          const json = await response.json();
          if (response.status === 200) {
            this.showNotification(
              "Данные успешно отправлены на email!",
              "success"
            );
            console.log("Успешная отправка:", json);
          } else {
            console.error("Ошибка отправки:", json);
            this.showNotification(
              "Ошибка при отправке: " + (json.message || "неизвестная ошибка"),
              "error"
            );
          }
        })
        .catch((error) => {
          console.error("Ошибка fetch:", error);
          this.showNotification("Ошибка сети при отправке формы", "error");
        });
    } catch (error) {
      console.error("Критическая ошибка в sendToEmail:", error);
      this.showNotification("Произошла критическая ошибка", "error");
    }
  }

  showNotification(message, type = "info") {
    // Создаем элемент уведомления
    const notification = document.createElement("div");
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            z-index: 10000;
            font-weight: bold;
            max-width: 300px;
            transition: all 0.3s ease;
        `;

    if (type === "success") {
      notification.style.background =
        "linear-gradient(135deg, #25D366, #128C7E)";
    } else if (type === "error") {
      notification.style.background =
        "linear-gradient(135deg, #FF6B6B, #C53030)";
    } else {
      notification.style.background =
        "linear-gradient(135deg, #C9A86B, #8B6B3D)";
    }

    notification.textContent = message;
    document.body.appendChild(notification);

    // Автоматически скрываем через 5 секунд
    setTimeout(() => {
      notification.style.opacity = "0";
      setTimeout(() => notification.remove(), 300);
    }, 5000);
  }

  generateMessage() {
    try {
      let message = `✅ Новая заявка с калькулятора\n\n`;
      message += `📋 Тип работ: ${this.formData.workType || "Не указано"}\n`;
      message += `🏗️ Материал: ${this.formData.material || "Не указано"}\n`;

      if (this.formData.workMethod) {
        message += `🔧 Способ выполнения: ${this.formData.workMethod}\n`;
      }

      if (this.formData.cuttingMethod) {
        message += `✂️ Способ резки: ${this.formData.cuttingMethod}\n`;
      }

      message += `\n📏 Параметры:\n`;

      // Простой и надежный способ получить параметры
      const parameterInputs = document.querySelectorAll(".parameter-input");
      if (parameterInputs.length === 0) {
        message += "Параметры не указаны\n";
      } else {
        parameterInputs.forEach((input, index) => {
          if (input.value && input.value.trim() !== "") {
            const label =
              input.placeholder || input.name || `Параметр ${index + 1}`;
            message += `• ${label}: ${input.value}\n`;
          }
        });
      }

      if (this.formData.coefficients && this.formData.coefficients.length > 0) {
        message += `\n⚡ Коэффициенты: ${this.formData.coefficients.join(
          ", "
        )}\n`;
      }

      message += `\n📞 Телефон: ${this.formData.phone || "Не указан"}\n`;
      message += `👤 Имя: ${this.formData.name || "Не указано"}\n`;
      message += `📍 Адрес: ${this.formData.address || "Не указан"}\n`;

      return message;
    } catch (error) {
      console.error("Ошибка в generateMessage:", error);
      return "Произошла ошибка при формировании сообщения";
    }
  }
}

// Initialize calculator when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new Calculator();
});

