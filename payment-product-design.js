const courseData = {
  id: 1,
  title: 'Product Design Essentials',
  instructor: 'Sophia Allen',
  duration: '8 weeks',
  priceInINR: 10707,
  tax: 1927,
  total: 12634,
  description: 'Learn design fundamentals, prototyping, and user research for modern products. Build a professional portfolio with real-world projects and gain insights from a design expert with 10+ years of experience.'
};

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('active');
  clearTimeout(toast.dismissTimeout);
  toast.dismissTimeout = setTimeout(() => {
    toast.classList.remove('active');
  }, 3000);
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
      subtotal: courseData.priceInINR,
      tax_amount: courseData.tax,
      total_amount: payment.amount,
      payment_method: 'card',
      data: {
        fullname: payment.fullname,
        email: payment.email,
        phone: payment.phone,
        instructor: payment.instructor,
        course: {
          id: courseData.id,
          title: courseData.title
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
      course_title: courseData.title,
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
  const originalText = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = 'Processing...';

  // Simulate delay
  setTimeout(async () => {
    const payment = {
      courseId: courseData.id,
      courseName: courseData.title,
      instructor: courseData.instructor,
      amount: courseData.total,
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

    // Save invoice to Supabase when available
    await saveInvoiceToSupabase(payment);

    // Hide form and show invoice
    form.parentElement.style.display = 'none';
    document.querySelector('.secure-note').style.display = 'none';
    document.querySelector('.payment-guarantee').style.display = 'none';
    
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
          <th>Instructor</th>
          <th>Price</th>
          <th>GST (18%)</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${payment.courseName}</td>
          <td>${payment.instructor}</td>
          <td>₹${courseData.priceInINR}</td>
          <td>₹${courseData.tax}</td>
          <td><strong>₹${payment.amount}</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="invoice-summary">
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>₹${courseData.priceInINR}</span>
      </div>
      <div class="summary-row">
        <span>GST (18%):</span>
        <span>₹${courseData.tax}</span>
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
      <p>Your course access has been activated. Check your email for login details and course materials.</p>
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
  // Create a simple text-based download
  const date = new Date(payment.timestamp).toLocaleDateString('en-IN');
  
  let content = `LEARNLOOP INVOICE\n`;
  content += `${payment.invoiceNo}\n\n`;
  content += `Invoice Date: ${date}\n`;
  content += `Bill To: ${payment.fullname}\n`;
  content += `Email: ${payment.email}\n`;
  content += `Phone: ${payment.phone}\n\n`;
  content += `COURSE: ${payment.courseName}\n`;
  content += `Instructor: ${payment.instructor}\n`;
  content += `Price: ₹${courseData.priceInINR}\n`;
  content += `GST (18%): ₹${courseData.tax}\n`;
  content += `Total Amount Paid: ₹${payment.amount}\n\n`;
  content += `Payment Method: Card ending in ${payment.cardLast4}\n`;
  content += `Status: Payment Successful\n\n`;
  content += `Thank you for your purchase!\n`;
  content += `Your course access has been activated.`;

  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
  element.setAttribute('download', `Invoice_${payment.invoiceNo}.txt`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  
  showToast('✓ Invoice downloaded!');
}

document.addEventListener('DOMContentLoaded', () => {
  const paymentForm = document.getElementById('payment-form');
  if (paymentForm) {
    paymentForm.addEventListener('submit', handlePaymentSubmit);
  }
});
