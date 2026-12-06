namespace LabTracker.Api.Services
{
    public class FileStorage
    {
        private readonly string _folder;

        public FileStorage(IWebHostEnvironment env)
        {
            _folder = Path.Combine(env.ContentRootPath, "uploads");
            Directory.CreateDirectory(_folder);
        }

        public async Task<string> SaveAsync(IFormFile file)
        {
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            var storedName = Guid.NewGuid().ToString("N") + extension;

            using var stream = new FileStream(Path.Combine(_folder, storedName), FileMode.Create);
            await file.CopyToAsync(stream);

            return storedName;
        }

        public string GetPath(string storedName)
        {
            return Path.Combine(_folder, storedName);
        }

        public void Delete(string storedName)
        {
            var path = GetPath(storedName);
            if (File.Exists(path))
                File.Delete(path);
        }
    }
}