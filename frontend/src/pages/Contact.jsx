
function Contact() {
  return (
    <section className="section simple-page">
      <span className="eyebrow">WE ARE HERE TO HELP</span>
      <h1>Let's Talk Fashion.</h1>

      <form className="contact-form" onSubmit={e => {
        e.preventDefault();
        alert("Connect this form to Django to send your message.");
      }}>
        <input placeholder="Your Name" required />
        <input type="email" placeholder="Email Address" required />
        <input placeholder="Subject" required />
        <textarea placeholder="Your Message" rows="6" required />
        <button className="main-btn">SEND MESSAGE</button>
      </form>
    </section>
  );
}

export default Contact;
