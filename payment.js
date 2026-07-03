// Course data (same as in script.js)
const courses = [
  {
    id: 1,
    title: 'Product Design Essentials',
    category: 'design',
    instructor: 'Sophia Allen',
    duration: '8 weeks',
    price: 10707,
    description: 'Learn design fundamentals, prototyping, and user research for modern products.'
  },
  {
    id: 2,
    title: 'Full-Stack Web Development',
    category: 'development',
    instructor: 'Rafael Martin',
    duration: '12 weeks',
    price: 14857,
    description: 'Build responsive web apps with HTML, CSS, JavaScript, and backend APIs.'
  },
  {
    id: 3,
    title: 'Marketing Strategy & Growth',
    category: 'marketing',
    instructor: 'Lina Novak',
    duration: '6 weeks',
    price: 9047,
    description: 'Master customer research, campaigns, and digital growth tactics.'
  },
  {
    id: 4,
    title: 'Remote Team Leadership',
    category: 'business',
    instructor: 'Mira Chen',
    duration: '5 weeks',
    price: 8217,
    description: 'Lead distributed teams with clarity, culture, and high-impact execution.'
  },
  {
    id: 5,
    title: 'Advanced JavaScript Fundamentals',
    category: 'development',
    instructor: 'Rafael Martin',
    duration: '7 weeks',
    price: 11537,
    description: 'Deepen your JavaScript skills with real-world components and patterns.'
  },
  {
    id: 6,
    title: 'Brand Storytelling for Creators',
    category: 'marketing',
    instructor: 'Lina Novak',
    duration: '4 weeks',
    price: 7387,
    description: 'Tell memorable stories, grow audiences, and explain your value clearly.'
  }
];

const GST_RATE = 0.18;

function formatPrice(amount) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  } catch (e) {
    return '₹' + Math.round(amount);
  }
}

function getUrlParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    courseId: params.get('courseId')
  };
}

function loadCourseDetails() {
  const { courseId } = getUrlParams();
  const courseInfo = document.getElementById('course-info');
  const coursePrice = document.getElementById('course-price');
  const courseTax = document.getElementById('course-tax');
  const totalPrice = document.getElementById('total-price');
  
  if (!courseId) {
    courseInfo.innerHTML = '<p class="error">Course not found. <a href="Learnloop.html#courses">Back to courses</a></p>';
    return;
  }

  const course = courses.find(c => c.id === Number(courseId));
  
  if (!course) {
    courseInfo.innerHTML = '<p class="error">Course not found. <a href="Learnloop.html#courses">Back to courses</a></p>';
    return;
  }

  // Calculate prices in INR (already in INR format)
  const priceInINR = course.price;
  const tax = Math.round(priceInINR * GST_RATE);
  const total = priceInINR + tax;

  // Store course data for submission
  window.currentCourse = {
    id: course.id,
    title: course.title,
    priceInINR: priceInINR,
    tax: tax,
    total: total
  };

  // Render course info
  courseInfo.innerHTML = `
    <div class="course-info-card">
      <h4>${course.title}</h4>
      <p class="course-instructor">Instructor: ${course.instructor}</p>
      <p class="course-duration">Duration: ${course.duration}</p>
      <p class="course-description">${course.description}</p>
    </div>
  `;

  // Update prices
  coursePrice.textContent = formatPrice(priceInINR);
  courseTax.textContent = formatPrice(tax);
  totalPrice.textContent = formatPrice(total);
}

async function saveInvoiceToSupabase(payment) {
  if (!window.learnloopSupabase || typeof window.learnloopSupabase.createInvoice !== 'function') return;
  try {
    const profileResult = await window.learnloopSupabase.fetchUserProfile?.();
    const userId = profileResult?.data?.user?.id || null;
    const invoicePayload = {
      user_id: userId,
      course_id: payment.courseId,
      invoice_no: payment.invoiceNo,
      subtotal: window.currentCourse?.priceInINR ?? payment.amount,
      tax_amount: window.currentCourse?.tax ?? 0,
      total_amount: payment.amount,
      payment_method: 'card',
      data: {
        fullname: payment.fullname,
        email: payment.email,
        phone: payment.phone,
        course: {
          id: window.currentCourse?.id,
          title: window.currentCourse?.title
        },
        cardLast4: payment.cardLast4,
        timestamp: payment.timestamp
      }
    };
    const { error } = await window.learnloopSupabase.createInvoice(invoicePayload);
    if (error) console.warn('Supabase invoice save failed', error);
  } catch (err) {
    console.warn('Supabase invoice save error', err);
  }
}

async function saveEnrollmentToSupabase(payment) {
  if (!window.learnloopSupabase || typeof window.learnloopSupabase.createEnrollment !== 'function') return;
  try {
    const profileResult = await window.learnloopSupabase.fetchUserProfile?.();
    const userId = profileResult?.data?.user?.id || null;
    const enrollmentPayload = {
      user_id: userId,
      course_id: payment.courseId,
      course_title: window.currentCourse?.title || payment.courseName,
      status: 'active',
      data: {
        invoice_no: payment.invoiceNo,
        fullname: payment.fullname,
        email: payment.email,
        phone: payment.phone,
        cardLast4: payment.cardLast4,
        timestamp: payment.timestamp
      }
    };
    const { error } = await window.learnloopSupabase.createEnrollment(enrollmentPayload);
    if (error) console.warn('Supabase enrollment save failed', error);
  } catch (err) {
    console.warn('Supabase enrollment save error', err);
  }
}

function handlePaymentSubmit(event) {
  event.preventDefault();
  
  const form = event.target;
  const formData = new FormData(form);
  
  // Validate form
  if (!form.checkValidity()) {
    showToast('Please fill in all required fields');
    return;
  }

  // Simulate payment processing
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Processing...';

  // Simulate delay
  setTimeout(async () => {
    const payment = {
      courseId: window.currentCourse.id,
      courseName: window.currentCourse.title,
      amount: window.currentCourse.total,
      fullname: formData.get('fullname'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      cardLast4: formData.get('card-number').slice(-4),
      timestamp: new Date().toISOString(),
      invoiceNo: 'INV-' + Date.now()
    };

    // Store payment in localStorage
    const enrollments = JSON.parse(localStorage.getItem('learnloop_enrollments') || '[]');
    enrollments.push(payment);
    localStorage.setItem('learnloop_enrollments', JSON.stringify(enrollments));

    // Save invoice and enrollment to Supabase when available
    await saveInvoiceToSupabase(payment);
    await saveEnrollmentToSupabase(payment);

    // Hide form and show invoice
    form.parentElement.style.display = 'none';
    document.querySelector('.secure-note').style.display = 'none';
    
    // Display invoice
    displayInvoice(payment);
    
    // Show success message
    showToast(`✓ Payment successful! Invoice generated.`);
  }, 1500);
}

function displayInvoice(payment) {
  const invoiceSection = document.getElementById('invoice-section');
  const invoiceContent = document.getElementById('invoice-content');
  
  const invoiceHTML = `
    <div class="invoice-details">
      <div class="invoice-row">
        <div class="invoice-label">Invoice Number:</div>
        <div class="invoice-value">${payment.invoiceNo}</div>
      </div>
      <div class="invoice-row">
        <div class="invoice-label">Invoice Date:</div>
        <div class="invoice-value">${new Date(payment.timestamp).toLocaleDateString('en-IN')}</div>
      </div>
      <div class="invoice-row">
        <div class="invoice-label">Invoice Time:</div>
        <div class="invoice-value">${new Date(payment.timestamp).toLocaleTimeString('en-IN')}</div>
      </div>
    </div>

    <div class="invoice-divider"></div>

    <div class="invoice-billing">
      <div class="billing-section">
        <h4>Bill To:</h4>
        <p><strong>${payment.fullname}</strong></p>
        <p>${payment.email}</p>
        <p>${payment.phone}</p>
      </div>
      <div class="billing-section">
        <h4>Company:</h4>
        <p><strong>LearnLoop</strong></p>
        <p>learnloop@gmail.com</p>
        <p>+91 9689385903</p>
      </div>
    </div>

    <div class="invoice-divider"></div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th>Course Name</th>
          <th>Price</th>
          <th>GST (18%)</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${payment.courseName}</td>
          <td>₹${window.currentCourse.priceInINR}</td>
          <td>₹${window.currentCourse.tax}</td>
          <td><strong>₹${payment.amount}</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="invoice-summary">
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>₹${window.currentCourse.priceInINR}</span>
      </div>
      <div class="summary-row">
        <span>GST (18%):</span>
        <span>₹${window.currentCourse.tax}</span>
      </div>
      <div class="summary-row total">
        <span>Total Amount Paid:</span>
        <span>₹${payment.amount}</span>
      </div>
      <div class="summary-row">
        <span>Payment Method:</span>
        <span>Card ending in ${payment.cardLast4}</span>
      </div>
    </div>

    <div class="invoice-footer">
      <p><strong>Thank you for your purchase!</strong></p>
      <p>Your course access has been activated. Check your email for login details.</p>
      <p class="small-text">This is a computer-generated invoice and does not require a signature.</p>
    </div>
  `;

  invoiceContent.innerHTML = invoiceHTML;
  invoiceSection.style.display = 'block';

  // Store payment data for download
  window.invoiceData = payment;

  // Attach download/print handlers
  const printBtn = document.getElementById('print-invoice');
  const downloadBtn = document.getElementById('download-invoice');

  if (printBtn) {
    printBtn.onclick = () => printInvoice(payment);
  }
  if (downloadBtn) {
    downloadBtn.onclick = () => downloadInvoiceAsPDF(payment);
  }
}

function printInvoice(payment) {
  const printWindow = window.open('', '', 'width=900,height=600');
  const invoiceContent = document.getElementById('invoice-content').innerHTML;
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${payment.invoiceNo}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; padding: 20px; background: white; }
        .print-container { max-width: 800px; margin: 0 auto; }
        .invoice-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
        .invoice-header h2 { font-size: 28px; color: #d4ab6f; }
        .invoice-details { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        .invoice-row { padding: 10px 0; }
        .invoice-label { font-weight: bold; color: #666; }
        .invoice-value { color: #333; margin-top: 5px; }
        .invoice-divider { height: 1px; background: #ddd; margin: 20px 0; }
        .invoice-billing { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 20px; }
        .billing-section h4 { margin-bottom: 10px; color: #333; }
        .billing-section p { margin: 5px 0; color: #666; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f5f5f5; font-weight: bold; color: #333; }
        .invoice-summary { margin-top: 20px; padding: 15px; background: #f9f9f9; border-left: 3px solid #d4ab6f; }
        .summary-row { display: flex; justify-content: space-between; padding: 8px 0; color: #333; }
        .summary-row.total { font-weight: bold; font-size: 16px; padding-top: 10px; border-top: 1px solid #ddd; }
        .invoice-footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
        .small-text { font-style: italic; margin-top: 10px; }
        @media print { body { background: white; } }
      </style>
    </head>
    <body>
      <div class="print-container">
        <div class="invoice-header">
          <h2>LearnLoop</h2>
          <p style="font-size: 18px; color: #666;">Invoice</p>
        </div>
        ${invoiceContent}
      </div>
      <script>
        window.print();
        setTimeout(() => window.close(), 500);
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

function downloadInvoiceAsPDF(payment) {
  // Create a simple text-based PDF content
  const invoiceContent = document.getElementById('invoice-content').innerText;
  const date = new Date(payment.timestamp).toLocaleDateString('en-IN');
  
  let csvContent = `LEARNLOOP INVOICE\n`;
  csvContent += `${payment.invoiceNo}\n\n`;
  csvContent += `Invoice Date: ${date}\n`;
  csvContent += `Bill To: ${payment.fullname}\n`;
  csvContent += `Email: ${payment.email}\n`;
  csvContent += `Phone: ${payment.phone}\n\n`;
  csvContent += `COURSE: ${payment.courseName}\n`;
  csvContent += `Price: ₹${window.currentCourse.priceInINR}\n`;
  csvContent += `GST (18%): ₹${window.currentCourse.tax}\n`;
  csvContent += `Total Amount Paid: ₹${payment.amount}\n\n`;
  csvContent += `Payment Method: Card ending in ${payment.cardLast4}\n`;
  csvContent += `Status: Payment Successful\n\n`;
  csvContent += `Thank you for your purchase!\n`;
  csvContent += `Your course access has been activated.`;

  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(csvContent));
  element.setAttribute('download', `Invoice_${payment.invoiceNo}.txt`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  
  showToast('✓ Invoice downloaded!');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('active');
  clearTimeout(toast.dismissTimeout);
  toast.dismissTimeout = setTimeout(() => {
    toast.classList.remove('active');
  }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  loadCourseDetails();
  
  const paymentForm = document.getElementById('payment-form');
  if (paymentForm) {
    paymentForm.addEventListener('submit', handlePaymentSubmit);
  }
});
